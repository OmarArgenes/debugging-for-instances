import { load, save } from './runtime.mjs';
import { open } from './checkout.mjs';

const runtime = load();
const ok = open(runtime);
console.log(ok ? 'checkout is open' : 'temporarily unavailable');
process.exitCode = ok ? 0 : 1;
save(runtime);
