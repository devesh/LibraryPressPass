import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const newspapers = require('../src/config/newspapers.js');
const pkg = require('../package.json');

const sharedEntries = [
  'background.js',
  'config',
  'shared',
  'content',
  'options',
  'popup',
  'report',
  'assets'
];

function matchPatterns() {
  const patterns = new Set();
  for (const newspaper of newspapers) {
    for (const hostname of newspaper.hostnames) {
      patterns.add(`*://${hostname}/*`);
      patterns.add(`*://*.${hostname}/*`);
    }
  }
  return Array.from(patterns).sort();
}

async function buildTarget(browser) {
  const source = path.join(root, 'src', `manifest.${browser}.json`);
  const destination = path.join(root, 'dist', browser);

  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });

  for (const entry of sharedEntries) {
    await cp(path.join(root, 'src', entry), path.join(destination, entry), { recursive: true });
  }

  const manifest = JSON.parse(await readFile(source, 'utf8'));
  const matches = matchPatterns();
  manifest.version = pkg.version;
  manifest.host_permissions = matches;
  manifest.content_scripts[0].matches = matches;

  await writeFile(path.join(destination, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Built ${browser}: ${manifest.name} ${manifest.version} (${matches.length} match patterns)`);
}

await Promise.all([buildTarget('chrome'), buildTarget('firefox')]);
