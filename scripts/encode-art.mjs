import { execFileSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../assets/', import.meta.url));
for (const source of await readdir(cwd)) {
  if (!source.endsWith('-v2.png')) continue;
  const output = source.replace(/\.png$/, '.webp');
  execFileSync('cwebp', ['-quiet', '-q', '90', '-sharp_yuv', '-m', '6', source, '-o', output], { cwd });
  console.log(output);
}
