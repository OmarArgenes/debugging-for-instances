#!/usr/bin/env node
// Keeps evidence before an action that could erase it: copies a file, or what a command prints, without ever replacing an earlier copy.
//   node tools/dfi-keep.mjs <case folder> <file>
//   some-command | node tools/dfi-keep.mjs <case folder> - <name>
// Prints the entry for `preservedBefore` or `artifacts`. MIT License, see ../LICENSE.md
import { createHash } from 'node:crypto';
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, parse, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function keep(caseDir, name, bytes) {
  if (!bytes.length) throw new Error('nothing to keep: the source is empty');
  if (!name || name !== basename(name) || /[\\/:]/.test(name) || name === '.' || name === '..') throw new Error('the name must be a plain file name');
  const dir = join(resolve(caseDir), 'evidence');
  mkdirSync(dir, { recursive: true });
  const { name: stem, ext } = parse(name);
  for (let n = 1; ; n += 1) {
    const file = n === 1 ? name : `${stem}-${n}${ext}`;
    try {
      writeFileSync(join(dir, file), bytes, { flag: 'wx' }); // fails if the file exists
      chmodSync(join(dir, file), 0o444); // stops accidental changes, not deliberate ones
      return { path: `evidence/${file}`, sha256: createHash('sha256').update(bytes).digest('hex') };
    } catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [caseDir, source, name] = process.argv.slice(2);
  if (!caseDir || !source || (source === '-' && !name)) {
    console.error('Usage: node tools/dfi-keep.mjs <case folder> <file>\n       some-command | node tools/dfi-keep.mjs <case folder> - <name>');
    process.exit(2);
  }
  try { console.log(JSON.stringify(keep(caseDir, name ?? basename(source), readFileSync(source === '-' ? 0 : source)))); }
  catch (e) { console.error(`Not kept: ${e.message}`); process.exit(1); }
}
