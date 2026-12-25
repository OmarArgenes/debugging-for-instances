import { load } from './runtime.mjs';

for (const [key, fields] of Object.entries(load())) console.log(`${key}: ${Object.entries(fields).map(([k, v]) => `${k}=${v}`).join(' ')}`);
