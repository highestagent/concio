// Writes dist/sw.js from scripts/sw.template.js after `vite build`.
// The precache list is every built file except the large anatomy models,
// which are cached the first time a student opens them. The version is a hash
// of the precached files, so each deploy that changes them installs a fresh
// cache and drops the old one.
import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {join, relative, sep} from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const template = new URL('./sw.template.js', import.meta.url).pathname;
const SKIP = [/^models\//, /^sw\.js$/];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(dist)
  .map((path) => relative(dist, path).split(sep).join('/'))
  .filter((path) => !SKIP.some((rx) => rx.test(path)))
  .sort();

if (!files.includes('index.html')) throw new Error('build-sw: dist/index.html not found; run vite build first');

const hash = createHash('sha256');
hash.update(readFileSync(template)); // a change to the worker itself is a new version too
for (const file of files) hash.update(file).update(readFileSync(join(dist, file)));
const version = hash.digest('hex').slice(0, 12);

// Firebase Hosting serves index.html at "/" (cleanUrls redirects /index.html),
// so the shell is cached under "/".
const precache = files.map((file) => (file === 'index.html' ? '/' : `/${file}`));

const source = readFileSync(template, 'utf8')
  .replace("'__VERSION__'", JSON.stringify(version))
  .replace('__PRECACHE__', JSON.stringify(precache, null, 2));
writeFileSync(join(dist, 'sw.js'), source);

console.log(`build-sw: dist/sw.js version ${version}, ${precache.length} files precached`);
