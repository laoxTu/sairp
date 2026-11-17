import path from 'path';
import { fileURLToPath } from 'url';

import { operate } from './operations/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

await run();

async function run() {
  await operate(root);
}
