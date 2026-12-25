import { load, save } from './runtime.mjs';
import { home } from './pages.mjs';

const runtime = load();
const ok = home(runtime);
console.log(ok ? 'home page answers' : 'no database connection available');
process.exitCode = ok ? 0 : 1;
save(runtime);
