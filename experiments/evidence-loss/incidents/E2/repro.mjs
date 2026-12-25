import { load, save } from './runtime.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from './router.mjs';

const runtime = load();
const found = resolve(runtime, JSON.parse(readFileSync(new URL('./modules.json', import.meta.url), 'utf8')), '/events');
console.log(`/events: ${found ? 'found' : 'not found'}`);
process.exitCode = found ? 0 : 1;
save(runtime);
