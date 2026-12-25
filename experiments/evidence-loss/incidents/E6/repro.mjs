import { load, save } from './runtime.mjs';
import { active } from './maintenance.mjs';

const runtime = load();
const on = active(runtime);
console.log(on ? 'maintenance page' : 'site is visible');
process.exitCode = on ? 1 : 0;
save(runtime);
