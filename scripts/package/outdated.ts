// 检查版本是否有更新项
import { NpmRegistry } from 'npm-registry-sdk';

import { versions } from './versions.ts';

const registry = new NpmRegistry();
const latestVersions: Record<string, string> = {};

for (const [pkg, version] of Object.entries(versions)) {
  const latest = await registry.getLatestVersion(pkg);
  if (
    latest.version !==
    (version.startsWith('^') ||
    version.startsWith('~') ||
    version.startsWith('=')
      ? version.substring(1)
      : version)
  )
    latestVersions[pkg] = `${version} -> ${latest.version}`;
}
console.log(JSON.stringify(latestVersions, null, 2));
