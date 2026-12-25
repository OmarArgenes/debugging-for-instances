import { load, save } from './runtime.mjs';
import { readFileSync } from 'node:fs';
import { price } from './catalog.mjs';

const runtime = load();
const shown = price(runtime, JSON.parse(readFileSync(new URL('./db.json', import.meta.url), 'utf8')), 'SKU-204');
console.log(`SKU-204 is shown at ${shown.toFixed(2)}`);
process.exitCode = shown === 49.9 ? 0 : 1;
save(runtime);
