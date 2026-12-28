import path from 'node:path';

import fs from 'fs/promises';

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

/**
 * 生成客户端注册表
 * @param root
 * @param descriptors
 */
export async function generateWeb(root: string, descriptors: Descriptor[]) {
  await fs.mkdir(path.join(root, 'src/generated/web'), { recursive: true });
  await generateRoutes(root, descriptors);
  await generateProvides(root, descriptors);
  await generateExports(root, descriptors, 'web/i18n');
  await generateExports(root, descriptors, 'web/proxy');
  await generateExports(root, descriptors, 'web/providers');
  await generateExports(root, descriptors, 'web/types');
}
