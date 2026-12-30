#!/usr/bin/env node
/**
 * Bundle-size report for antd-solid subpath entries.
 *
 * Each entry is bundled from its built subpath export with Vite (production
 * minification), externalizing only the Solid runtime peers. The reported
 * gzip size therefore reflects the component code + theme + CSS-in-JS runtime
 * a consumer pulls in for that import.
 */
import { build } from 'vite';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const componentsDir = resolve(root, 'packages/components');

const entries = [
  ['antd-solid', 'dist/index.js'],
  ['antd-solid/button', 'dist/button/index.js'],
  ['antd-solid/input', 'dist/input/index.js'],
  ['antd-solid/typography', 'dist/typography/index.js'],
  ['antd-solid/space', 'dist/space/index.js'],
  ['antd-solid/flex', 'dist/flex/index.js'],
  ['antd-solid/divider', 'dist/divider/index.js'],
  ['antd-solid/layout', 'dist/layout/index.js'],
  ['antd-solid/grid', 'dist/grid/index.js'],
  ['antd-solid/splitter', 'dist/splitter/index.js'],
  ['antd-solid/masonry', 'dist/masonry/index.js'],
  ['antd-solid/empty', 'dist/empty/index.js'],
  ['antd-solid/tag', 'dist/tag/index.js'],
  ['antd-solid/badge', 'dist/badge/index.js'],
  ['antd-solid/avatar', 'dist/avatar/index.js'],
  ['antd-solid/card', 'dist/card/index.js'],
  ['antd-solid/descriptions', 'dist/descriptions/index.js'],
  ['antd-solid/collapse', 'dist/collapse/index.js'],
  ['antd-solid/image', 'dist/image/index.js'],
  ['antd-solid/carousel', 'dist/carousel/index.js'],
  ['antd-solid/app', 'dist/app/index.js'],
];

const kb = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

let failed = false;
const rows = [];

for (const [label, entry] of entries) {
  try {
    const result = await build({
      root: componentsDir,
      configFile: false,
      logLevel: 'silent',
      publicDir: false,
      build: {
        write: false,
        minify: true,
        sourcemap: false,
        modulePreload: false,
        reportCompressedSize: false,
        lib: {
          entry: resolve(componentsDir, entry),
          formats: ['es'],
          fileName: 'bundle',
        },
        rollupOptions: {
          external: ['solid-js', /^solid-js\//, '@solidjs/web', /^@solidjs\/web\//],
        },
      },
    });
    const outputs = Array.isArray(result) ? result : [result];
    let code = '';
    for (const output of outputs) {
      if ('output' in output) {
        for (const chunk of output.output) {
          if (chunk.type === 'chunk') code += chunk.code;
        }
      }
    }
    const raw = Buffer.byteLength(code);
    const gzip = gzipSync(Buffer.from(code), { level: 9 }).length;
    rows.push({ label, raw, gzip });
  } catch (error) {
    failed = true;
    console.error(`Failed to measure ${label}:`, error?.message ?? error);
  }
}

const nameWidth = Math.max(...rows.map((r) => r.label.length), 10);
console.log(`${'entry'.padEnd(nameWidth)}  ${'minified'.padStart(12)}  ${'gzip'.padStart(10)}`);
console.log(`${'-'.repeat(nameWidth)}  ${'-'.repeat(12)}  ${'-'.repeat(10)}`);
for (const row of rows) {
  console.log(
    `${row.label.padEnd(nameWidth)}  ${kb(row.raw).padStart(12)}  ${kb(row.gzip).padStart(10)}`,
  );
}

if (failed) process.exit(1);
