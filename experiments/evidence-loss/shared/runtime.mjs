// What the running process holds in memory. It is lost when the process restarts.
import { readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { gunzipSync, gzipSync } from 'node:zlib';

const file = new URL('./runtime/state.bin', import.meta.url);
export const load = () => deserialize(gunzipSync(readFileSync(file)));
export const save = (state) => writeFileSync(file, gzipSync(serialize(state)));
