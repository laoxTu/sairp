import { readFile, writeFile } from 'node:fs/promises';

import { versions } from './versions.ts';

// 用于保证所有package.json中的版本一致
const pm = 'pnpm@12.18.0';

/**
 * 修正版本，并返回是否改变
 */
function amend(record?: Record<string, string>) {
  let changed = false;
  if (record) {
    for (const [key, value] of Object.entries(versions)) {
      if (record[key] && record[key] !== value) {
        record[key] = value;
        changed = true;
      }
    }
  }
  return changed;
}

function sync(pkg: any) {
  let changed = false;
  if (pkg.packageManager !== pm) {
    pkg.packageManager = pm;
    changed = true;
  }
  // 确保amend运行，分别列出
  changed = amend(pkg.devDependencies) || changed;
  changed = amend(pkg.dependencies) || changed;
  return changed;
}

async function update(file: string) {
  const raw = await readFile(file, 'utf-8');
  const data = JSON.parse(raw);
  if (sync(data)) {
    await writeFile(file, JSON.stringify(data, null, 2), 'utf-8');
  }
}

export async function invoke(root: string) {
  await update(`${root}/package.json`);
  await update(`${root}/web/package.json`);
  await update(`${root}/api/package.json`);
}
