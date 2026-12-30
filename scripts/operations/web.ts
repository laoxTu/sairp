import path from 'node:path';

import fg from 'fast-glob';
import fs from 'fs/promises';
import { OpenAI } from 'openai';

import { locales } from '@/generals/constants.js';

import { Descriptor } from './models.js';
import { generateExports } from './utils.js';

/**
 * 生成需要注册的路由
 */
async function generateRoutes(root: string, descriptors: Descriptor[]) {
  // 生成schema导出
  const exports: {
    name: string;
    import: string;
  }[] = [];
  for (const {
    headinfo,
    relative,
    manifest: { id },
  } of descriptors) {
    const filename = path.join(headinfo.root, relative, 'web/routes.ts');
    try {
      await fs.access(filename);
      exports.push({
        name: `  ${id}(context);`,
        import: `import ${id} from '${headinfo.alias}/${relative}/web/routes.js';`,
      });
    } catch {}
  }

  await fs.writeFile(
    path.join(root, 'src/generated/web/routes.ts'),
    `import { RouteConfigureContext } from '@/generals/web/router.js';\n\n` +
      `${exports.map((u) => u.import).join('\n')}\n\n` +
      `export default function (context: RouteConfigureContext) {\n${exports
        .map((u) => u.name)
        .join('\n')}\n}`,
  );
}

/**
 * 生成需要注册的配置
 */
async function generateProvides(root: string, descriptors: Descriptor[]) {
  // 生成schema导出
  const exports: {
    name: string;
    import: string;
  }[] = [];
  for (const {
    headinfo,
    relative,
    manifest: { id },
  } of descriptors) {
    const filename = path.join(headinfo.root, relative, 'web/provides.ts');
    try {
      await fs.access(filename);
      exports.push({
        name: `  ...${id}(),`,
        import: `import ${id} from '${headinfo.alias}/${relative}/web/provides.js';`,
      });
    } catch {}
  }

  await fs.writeFile(
    path.join(root, 'src/generated/web/provides.ts'),
    `import { makeEnvironmentProviders } from '@angular/core';\n\n` +
      `${exports.map((u) => u.import).join('\n')}\n\n` +
      `export const provideModules = () => makeEnvironmentProviders([\n${exports.map((u) => u.name).join('\n')}\n]);\n`,
  );
}

async function generateIcons(root: string, iconTypes: Record<string, string>) {
  const pattern = /i:([\w-]+):([\w-]+)/g;
  const icons: Map<string, Set<string>> = new Map();
  for await (const file of fg.stream(
    ['src/**/*.{ts,html}', '!src/**/*.spec.ts', '!src/**/*.test.ts'],
    {
      absolute: true,
      cwd: root,
      onlyFiles: true,
    },
  )) {
    const content = await fs.readFile(file, 'utf-8');
    for (const match of content.matchAll(pattern)) {
      const [, collection, icon] = match;
      const iconType = iconTypes[collection];
      if (!iconType) {
        console.warn(`icon type [${collection}] is invalid`);
        continue;
      }

      let set = icons.get(collection);
      if (!set) {
        set = new Set();
        icons.set(collection, set);
      }
      if (set.has(icon)) continue;
      const source = path.join(root, iconType, `${icon}.svg`);
      const target = path.join(
        root,
        'web/public/icons',
        collection,
        `${icon}.svg`,
      );

      try {
        await fs.access(source);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.cp(source, target, {
          force: false,
          errorOnExist: false,
        });
        set.add(icon);
      } catch (err) {
        console.error(err);
      }
    }
  }

  await fs.writeFile(
    path.join(root, 'web/public/icons.css'),
    [...icons.entries()]
      .map(([type, set]) =>
        [...set.values()]
          .map(
            (icon) =>
              `.i\\:${type}\\:${icon}{--icon:url("/icons/${type}/${icon}.svg")}`,
          )
          .join(''),
      )
      .join(''),
  );
}

async function translate(language: string, texts: Record<string, string>) {
  if (!Object.entries(texts).length) return {};

  const client = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: process.env.DEV_API_KEY,
  });

  const response = await client.chat.completions.create({
    model: 'deepseek-flash',
    stream: false,
    response_format: {
      type: 'json_object',
    },
    messages: [
      {
        role: 'user',
        content: `translate the json below to ${language}, return only json. ${JSON.stringify(texts)}`,
      },
    ],
  });

  const content = response.choices[0].message.content;

  if (content) {
    console.info('translated words:', content);
    return JSON.parse(content);
  }

  throw new Error('failed to parse message');
}

async function generateTranslations(root: string, language: string) {
  const source = (await import('../../web/public/locale/messages.json')).default
    .translations;
  const target: Record<string, string> = {};
  const origin: Record<string, string> = {};
  const targetPath = path.join(
    root,
    'web/public/locale',
    `messages.${language}.json`,
  );

  const fill = (json?: Record<string, string>) => {
    for (const [key, value] of Object.entries(source)) {
      const ov = json?.[key];
      if (ov) origin[key] = ov;
      else target[key] = value;
    }
  };

  try {
    await fs.access(targetPath);
    const originStr = await fs.readFile(targetPath, 'utf-8');
    const json = JSON.parse(originStr);
    fill(json.translations);
  } catch {
    fill();
  }

  await fs.writeFile(
    targetPath,
    JSON.stringify(
      {
        locale: language,
        translations: {
          ...origin,
          ...(await translate(language, target)),
        },
      },
      null,
      2,
    ),
  );
}

/**
 * 生成客户端注册表
 * @param root
 * @param descriptors
 */
export async function generateWeb(root: string, descriptors: Descriptor[]) {
  await fs.mkdir(path.join(root, 'src/generated/web'), { recursive: true });
  await generateRoutes(root, descriptors);
  await generateProvides(root, descriptors);
  await generateIcons(root, (await import('../../web/icons.json')).default);
  await generateExports(root, descriptors, 'web/i18n');
  await generateExports(root, descriptors, 'web/proxy');
  await generateExports(root, descriptors, 'web/providers');
  await generateExports(root, descriptors, 'web/types');
  for (const locale of Object.values(locales)) {
    if (locale.code === 'zh') continue;
    await generateTranslations(root, locale.code);
  }
}
