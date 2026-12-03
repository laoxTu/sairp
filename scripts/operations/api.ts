import path from 'node:path';

import fs from 'fs/promises';

import { Descriptor } from './models.js';
import { generateProxy } from './proxy.js';
import { generateExports } from './utils.js';

/**
 * 生成schema集合，作为dbt(able)引用
 */
async function generateSchemas(root: string, descriptors: Descriptor[]) {
  // 生成schema导出
  const exports: string[] = [];
  for (const { headinfo, relative } of descriptors) {
    const filename = path.join(headinfo.root, relative, 'api/schemas.ts');
    try {
      await fs.access(filename);
      exports.push(
        `export * from '${headinfo.alias}/${relative}/api/schemas.js';`,
      );
    } catch {}
  }

  // 服务端注册
  await fs.writeFile(
    path.join(root, 'src/generated/api/dbt.ts'),
    exports.join('\n'),
  );
}

/**
 * 生成relation平铺，以供drizzle query用
 */
async function generateRelation(root: string, descriptors: Descriptor[]) {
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
    const filename = path.join(headinfo.root, relative, 'api/relations.ts');
    try {
      await fs.access(filename);
      exports.push({
        name: `  ...${id},`,
        import: `import ${id} from '${headinfo.alias}/${relative}/api/relations.js';`,
      });
    } catch {}
  }

  // 服务端注册
  await fs.writeFile(
    path.join(root, 'src/generated/api/relations.ts'),
    `${exports.map((u) => u.import).join('\n')}\n\n` +
      `export default {\n${exports.map((u) => u.name).join('\n')}\n};`,
  );
}

/**
 * 生成需要注册的APP模块
 */
async function generateModules(root: string, descriptors: Descriptor[]) {
  // 生成schema导出
  const exports: {
    name: string;
    import: string;
  }[] = [];
  for (const {
    headinfo,
    manifest: { api },
    relative,
  } of descriptors) {
    if (!api) continue;
    const filename = path.join(headinfo.root, relative, 'api/module.ts');
    try {
      await fs.access(filename);
      exports.push({
        name: `  ${api}Module,`,
        import: `import { ${api}Module } from '${headinfo.alias}/${relative}/api/module.js';`,
      });
    } catch {}
  }

  // 服务端注册
  await fs.writeFile(
    path.join(root, 'src/generated/api/modules.ts'),
    `${exports.map((u) => u.import).join('\n')}\n\n` +
      `export default [\n${exports.map((u) => u.name).join('\n')}\n];`,
  );
}

/**
 * 生成服务端注册表
 * @param root
 * @param descriptors
 */
export async function generateApi(root: string, descriptors: Descriptor[]) {
  await fs.mkdir(path.join(root, 'src/generated/api'), { recursive: true });
  await generateSchemas(root, descriptors);
  await generateRelation(root, descriptors);
  await generateModules(root, descriptors);
  await generateExports(root, descriptors, 'dtos');
  await generateExports(root, descriptors, 'api/models');
  await generateExports(root, descriptors, 'api/repositories');
  await generateProxy();
}
