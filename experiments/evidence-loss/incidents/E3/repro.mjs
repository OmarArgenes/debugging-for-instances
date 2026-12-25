import { load, save } from './runtime.mjs';
import { send } from './mail.mjs';

const runtime = load();
const sent = send(runtime);
console.log(sent ? 'mail is going out' : 'mail is waiting');
process.exitCode = sent ? 0 : 1;
save(runtime);
