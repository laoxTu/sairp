import fs from 'fs/promises';
import path from 'path';

import { graph } from '@/generals/index.js';

import { generateApi } from './api.js';
import type { Descriptor, Headinfo, Manifest } from './models.js';
import { generateWeb } from './web.ts';

/**
 * 收集某一源码集合下的模块
 * @returns 返回描述符集合
 */
async function collect(headinfo: Headinfo) {
  const { root } = headinfo;
  try {
    await fs.access(root);
    const entries = await fs.readdir(root, { withFileTypes: true });
    const folders = entries.filter((u) => u.isDirectory());
    const descriptors: Descriptor[] = [];
    let sequence = 0;
    for (const folder of folders) {
      const apath = path.join(root, folder.name);
      const mpath = path.join(apath, 'manifest.json');
      try {
        await fs.access(mpath);
        const manifest: Manifest = JSON.parse(
          await fs.readFile(mpath, 'utf-8'),
        );
        if (!manifest || manifest.disabled) continue;
        descriptors.push({
          manifest,
          headinfo,
          relative: folder.name,
          sequence,
        });
        sequence++;
      } catch {}
    }
    return descriptors;
  } catch {
    console.warn(`[manifest]: folder not found. (${root})`);
    return [];
  }
}

/**
 * 分析manifest文件，生成注册表
 * @param root
 */
export async function operate(root: string) {
  const descriptors = graph.list.sort(
    [
      ...(await collect({ root: path.join(root, 'src'), alias: '@' })),
      ...(await collect({
        root: path.join(root, 'plugins'),
        alias: '@plugins',
      })),
    ].sort((a, b) => (a.manifest.sequence ?? 0) - (b.manifest.sequence ?? 0)),
    (t) => t.manifest.id,
    (t) => t.manifest.requires,
  );

  await generateApi(root, descriptors);
  await generateWeb(root, descriptors);
}
