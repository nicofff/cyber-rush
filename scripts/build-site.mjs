import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '_site');
const scripts = (await readdir(root)).filter((name) => name.endsWith('.js'));
const assets = (await readdir(join(root, 'assets')))
  .filter((name) => /(-v2\.webp|\.woff2|-LICENSE\.txt)$/.test(name))
  .map((name) => 'assets/' + name);
const paths = ['index.html', 'styles.css', ...scripts, ...assets].sort();
const files = await Promise.all(paths.map(async (path) => [path, await readFile(join(root, path))]));

// One content hash keeps the scripts, art and fonts in a cached page on the same release.
const hash = createHash('sha256');
for (const [path, data] of files) hash.update(path).update('\0').update(data).update('\0');
const release = 'releases/' + hash.digest('hex').slice(0, 16) + '/';
await rm(output, { recursive: true, force: true });
await mkdir(join(output, release, 'assets'), { recursive: true });
for (const [path, data] of files) {
  if (path === 'index.html') {
    const html = data.toString().replace('<head>', '<head>\n    <base href="' + release + '" />');
    await writeFile(join(output, path), html);
  } else {
    await writeFile(join(output, release, path), data);
  }
}
await writeFile(join(output, '.nojekyll'), '');
console.log('Built ' + files.length + ' files in _site with assets under ' + release);
