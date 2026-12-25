// Prepares one incident folder by running the code that causes the fault. MIT License, see ../../LICENSE.md
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const here = fileURLToPath(new URL('.', import.meta.url));
export const truthOf = (id) => JSON.parse(readFileSync(join(here, 'truth', `${id}.json`), 'utf8'));

export async function setup(id, dir, who = truthOf(id).culprit) {
  cpSync(join(here, 'shared'), dir, { recursive: true });
  cpSync(join(here, 'incidents', id), dir, { recursive: true });
  mkdirSync(join(dir, 'runtime'));
  const load = (file) => import(pathToFileURL(join(dir, file)).href);
  const c = truthOf(id).candidates[who];
  const input = c.inputFile ? JSON.parse(readFileSync(join(dir, c.inputFile), 'utf8')) : c.input;
  const call = (await load(`${c.file ?? who}.mjs`))[c.call];
  const state = {};
  for (let i = 0; i < (c.times ?? 1); i += 1) {
    try { call(state, input, ...(c.extra ?? [])); } catch { /* a failing call is one of the faults */ }
  }
  (await load('runtime.mjs')).save(state);
}
