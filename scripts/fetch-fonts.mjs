#!/usr/bin/env node
// Downloads the self-hosted font files if they are missing (they are normally committed in src/assets/fonts/).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'fonts');
const files = ['plus-jakarta-sans-latin-500-normal', 'plus-jakarta-sans-latin-600-normal', 'plus-jakarta-sans-latin-700-normal', 'plus-jakarta-sans-latin-800-normal', 'inter-latin-400-normal', 'inter-latin-400-italic', 'inter-latin-500-normal', 'inter-latin-600-normal', 'inter-latin-700-normal'];
await fs.mkdir(DIR, { recursive: true });
for (const f of files) {
  const dest = path.join(DIR, f + '.woff2');
  try { await fs.access(dest); continue; } catch {}
  const pkg = f.startsWith('plus-jakarta-sans') ? 'plus-jakarta-sans' : 'inter';
  try {
    const res = await fetch(`https://cdn.jsdelivr.net/npm/@fontsource/${pkg}@5/files/${f}.woff2`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
    console.log('Fetched font ' + f);
  } catch (err) { console.warn('Could not fetch font ' + f + ' (' + err.message + '); the browser will fall back to system fonts.'); }
}
