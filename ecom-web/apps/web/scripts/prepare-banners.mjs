import { mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = join(appRoot, 'src/assets/images/banners');
const outputRoot = join(appRoot, 'src/assets/generated/banners');

// Decode large originals during the build, never in the serving process.
// Keep originals intact and preserve aspect ratios without upscaling.
sharp.concurrency(1);
sharp.cache(false);

let count = 0;
let sourceBytes = 0;
let outputBytes = 0;

async function prepareDirectory(source, output) {
  await mkdir(output, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const input = join(source, entry.name);
    const destination = join(output, entry.name);
    if (entry.isDirectory()) {
      await prepareDirectory(input, destination);
    } else if (/\.jpe?g$/i.test(entry.name)) {
      const result = await sharp(input)
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(destination);
      count += 1;
      sourceBytes += (await stat(input)).size;
      outputBytes += result.size;
    }
  }
}

await prepareDirectory(sourceRoot, outputRoot);
console.log(
  `Prepared ${count} banners: ${(sourceBytes / 1048576).toFixed(1)} MB → ${(outputBytes / 1048576).toFixed(1)} MB (maximum edge 2400px)`,
);
