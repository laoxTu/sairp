import path from 'node:path';

import fs from 'fs/promises';

import { Descriptor } from './models.js';

/**
 * 生成export 文件
 */
export async function generateExports(
  root: string,
  descriptors: Descriptor[],
  file: string,
) {
  // 生成schema导出
  const exports: string[] = [];
  for (const { headinfo, relative } of descriptors) {
    const filename = path.join(headinfo.root, relative, `${file}.ts`);
    try {
      await fs.access(filename);
      exports.push(`export * from '${headinfo.alias}/${relative}/${file}.js';`);
    } catch {}
  }

  // 服务端注册
  await fs.writeFile(
    path.join(root, `src/generated/${file}.ts`),
    exports.join('\n'),
  );
}
