import path from 'path';
import { fileURLToPath } from 'url';

import { invoke } from './index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
await invoke(root);
