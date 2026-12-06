import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
export async function tokenCSS() {
  const tokens = JSON.parse(await readFile(new URL('config/theme/tokens.json', root), 'utf8'));
  const lines = Object.entries(tokens).flatMap(([group, values]) =>
    Object.entries(values).map(([key, value]) => `  --${group}-${key}: ${value};`),
  );
  return `/* Generated from config/theme/tokens.json. Run npm run tokens. */\n:root {\n${lines.join('\n')}\n}\n`;
}
export async function layoutCSS() {
  const responsive = JSON.parse(await readFile(new URL('config/responsive.json', root), 'utf8'));
  const { tablet, desktop, wide } = responsive.breakpoints;
  if (!Number.isInteger(responsive.compactHeight) || responsive.compactHeight <= 0)
    throw new Error('compactHeight must be a positive integer.');
  if (
    ![tablet, desktop, wide].every(Number.isInteger) ||
    !(0 < tablet && tablet < desktop && desktop < wide)
  )
    throw new Error('Responsive breakpoints must be positive increasing integers.');
  const queries = {
    mobile: `(max-width: ${tablet - 1}px)`,
    'tablet-down': `(max-width: ${desktop - 1}px)`,
    tablet: `(min-width: ${tablet}px) and (max-width: ${desktop - 1}px)`,
    wide: `(min-width: ${wide}px)`,
    short: `(max-height: ${responsive.compactHeight}px)`,
  };
  const sources = await Promise.all(
    ['foundation.css', 'application.css'].map(async (file) => {
      const css = await readFile(new URL(`apps/web/src/styles/${file}`, root), 'utf8');
      return css.replace(/@media \(\-\-([a-z-]+)\)/g, (_, name) => {
        if (!queries[name]) throw new Error(`Unknown responsive query ${name}`);
        return `@media ${queries[name]}`;
      });
    }),
  );
  return (
    '/* Generated from src/styles and config/responsive.json. Run npm run tokens. */\n' +
    sources.join('\n')
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(new URL('apps/web/src/app/', root), { recursive: true });
  await writeFile(new URL('apps/web/src/app/theme.css', root), await tokenCSS());
  await writeFile(new URL('apps/web/src/app/layout.css', root), await layoutCSS());
  console.log('Generated theme.css and layout.css from config/theme and config/responsive.json');
}
