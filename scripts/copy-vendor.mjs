// Copies the prebuilt three-live bundles into public/vendor so the browser can
// load them as plain scripts. three-live runs generated scenes in a sandboxed
// worker that boots from its own bundle, so it must be served as-is rather
// than re-bundled by Vite.
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'three-live', 'dist');
const dest = join(root, 'public', 'vendor', 'three-live');

const files = [
  'three-live-full.min.js',
  'three-live-kit-science.min.js',
  'three-live-kit-mechanical.min.js',
];

mkdirSync(dest, {recursive: true});
for (const file of files) copyFileSync(join(src, file), join(dest, file));

// Theme: three-live tints the selected mesh light blue in its fragment shader.
// In Concio blue means "the AI is speaking" and focus is signal orange, so the
// tint is swapped for a warm one. Fails loudly if a new three-live version
// changes the shader, rather than silently shipping the wrong color.
const full = join(dest, 'three-live-full.min.js');
const BLUE_TINT = 'vec3(uEmissive*0.35,uEmissive*0.5,uEmissive*0.7)';
const SIGNAL_TINT = 'vec3(uEmissive*0.42,uEmissive*0.14,uEmissive*0.02)';
const code = readFileSync(full, 'utf8');
const count = code.split(BLUE_TINT).length - 1;
if (count === 0) throw new Error('three-live: selection tint not found; check the theme patch in scripts/copy-vendor.mjs');
writeFileSync(full, code.replaceAll(BLUE_TINT, SIGNAL_TINT));

console.log(`three-live: copied ${files.length} bundles to public/vendor/three-live (selection tint themed in ${count} shaders)`);
