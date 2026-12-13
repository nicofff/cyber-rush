import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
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

// Late scene requests can outlive a deployment. Keep versioned art filenames outside release folders.
const hash = createHash('sha256');
for (const [path, data] of files) hash.update(path).update('\0').update(data).update('\0');
const release = 'releases/' + hash.digest('hex').slice(0, 16) + '/';
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'assets'), { recursive: true });
await mkdir(join(output, release), { recursive: true });
for (const [path, data] of files) {
  if (path === 'index.html') {
    const html = data
      .toString()
      .replace(/src="([^"]+\.js)"/g, 'src="' + release + '$1"')
      .replace('href="styles.css"', 'href="' + release + 'styles.css"');
    await writeFile(join(output, path), html);
  } else if (path.startsWith('assets/')) {
    await writeFile(join(output, path), data);
  } else if (path === 'styles.css') {
    await writeFile(
      join(output, release, path),
      data.toString().replaceAll("url('assets/", "url('../../assets/"),
    );
  } else {
    await writeFile(join(output, release, path), data);
  }
}
// Tabs opened on either of the first two releases still request the island under their old base URL.
for (const [revision, image] of [
  ['dbc7a8369f872940', 'island-v2.png'],
  ['9f727c45c3999321', 'island-v2.webp'],
]) {
  const folder = join(output, 'releases', revision, 'assets');
  await mkdir(folder, { recursive: true });
  await copyFile(join(root, 'assets', image), join(folder, image));
}
await writeFile(join(output, '.nojekyll'), '');
console.log('Built ' + files.length + ' files in _site with code under ' + release);
