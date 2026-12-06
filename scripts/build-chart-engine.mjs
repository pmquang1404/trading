import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'apps/web/public/chart-engine');
await mkdir(out, { recursive: true });
await build({
  absWorkingDir: root,
  entryPoints: ['apps/web/src/chart-engine/frame.ts'],
  outfile: resolve(out, 'frame.js'),
  bundle: true,
  minify: true,
  sourcemap: false,
  platform: 'browser',
  format: 'iife',
  target: 'es2022',
  legalComments: 'linked',
  tsconfig: resolve(root, 'apps/web/tsconfig.json'),
  plugins: [
    {
      name: 'pro-public-core-bridge',
      setup(api) {
        api.onResolve({ filter: /^klinecharts$/ }, (args) =>
          args.importer.includes('@klinecharts/pro/dist/')
            ? { path: resolve(root, 'apps/web/src/chart-engine/core-bridge.ts') }
            : undefined,
        );
      },
    },
  ],
});
const tokens = JSON.parse(await readFile(resolve(root, 'config/theme/tokens.json'), 'utf8'));
const responsive = JSON.parse(await readFile(resolve(root, 'config/responsive.json'), 'utf8'));
const vars = Object.entries(tokens)
  .flatMap(([group, values]) =>
    Object.entries(values).map(([name, value]) => `--${group}-${name}:${value};`),
  )
  .join('');
const customCSS = (
  await readFile(resolve(root, 'apps/web/src/chart-engine/frame.css'), 'utf8')
).replaceAll('(--mobile)', `(max-width: ${responsive.breakpoints.tablet - 1}px)`);
await copyFile(
  resolve(root, 'node_modules/@klinecharts/pro/dist/klinecharts-pro.css'),
  resolve(out, 'pro.css'),
);
await writeFile(resolve(out, 'frame.css'), `:root{${vars}}\n${customCSS}`);
await writeFile(
  resolve(out, 'frame.html'),
  '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; connect-src \'self\'; object-src \'none\'; base-uri \'none\'"><title>Biểu đồ chứng khoán Việt Nam</title><link rel="stylesheet" href="pro.css"><link rel="stylesheet" href="frame.css"></head><body><div id="chart" aria-label="Biểu đồ phân tích"></div><script src="frame.js"></script></body></html>',
);
for (const [name, path] of [
  ['KLINECHARTS-LICENSE', 'node_modules/klinecharts/LICENSE'],
  ['PRO-LICENSE', 'node_modules/@klinecharts/pro/LICENSE'],
])
  await copyFile(resolve(root, path), resolve(out, name));
console.log('Built local Pro chart assets (locked Pro 0.1.1 / core 9.8.12).');
