import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { tokenCSS, layoutCSS } from './build-tokens.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const failures = [];
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};
const read = (path) => readFile(resolve(root, path), 'utf8');
async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}
async function walk(folder) {
  const result = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.next', '.venv', 'archive', 'artifacts'].includes(entry.name))
      continue;
    const path = resolve(folder, entry.name);
    if (entry.isDirectory()) result.push(...(await walk(path)));
    else if (/\.(md|json|mjs|ts|tsx|css)$/.test(entry.name)) result.push(path);
  }
  return result;
}
const required = [
  'AGENTS.md',
  'README.md',
  'apps/web/package.json',
  'apps/web/next.config.ts',
  'config/architecture.json',
  'config/app.ts',
  'config/responsive.json',
  'config/markets.ts',
  'config/navigation.ts',
  'config/instruments.ts',
  'config/market-data.ts',
  'config/features.ts',
  'config/theme/tokens.json',
  'config/screener-presets.json',
  'contracts/domain.ts',
  'contracts/market-data.schema.json',
  'docs/human/README.md',
  'docs/human/development/GETTING_STARTED.md',
  'docs/human/development/CUSTOMIZATION.md',
  'docs/human/data/SOURCES.md',
  'docs/agents/README.md',
  'docs/agents/architecture/UI_ARCHITECTURE.md',
  'docs/agents/architecture/DATA_CONTRACTS.md',
  'docs/agents/design/DESIGN_SYSTEM.md',
  'docs/agents/design/SCREEN_SPECS.md',
  'docs/agents/QUALITY_GATES.md',
  'docs/agents/WORKFLOW.md',
  'apps/web/src/app/theme.css',
  'apps/web/src/app/api/market/route.ts',
  ...['task-brief', 'screen-spec', 'data-adapter', 'review-report', 'handoff'].map(
    (n) => `docs/agents/templates/${n}.md`,
  ),
];
for (const path of required) assert(await exists(resolve(root, path)), `Missing ${path}`);
const files = await walk(root);
for (const file of files) {
  const name = relative(root, file),
    text = await readFile(file, 'utf8');
  if (file.endsWith('.json')) {
    try {
      JSON.parse(text);
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
  }
  if (file.endsWith('.mjs')) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert(result.status === 0, `${name}: ${result.stderr}`);
  }
  if (file.endsWith('.md')) {
    assert((text.match(/^```/gm) || []).length % 2 === 0, `${name}: unbalanced fences`);
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1].replace(/^<|>$/g, '').split('#')[0];
      if (!target || /^(https?:|mailto:|\/)/.test(target)) continue;
      assert(
        await exists(resolve(dirname(file), decodeURIComponent(target))),
        `${name}: broken link ${target}`,
      );
    }
  }
  if (name.startsWith('apps/web/src/')) {
    assert(
      !/(?:from\s*|import\s*\()\s*['"][^'"]*(?:archive|tests\/fixtures)/.test(text),
      `${name}: forbidden runtime fixture/archive import`,
    );
    if (/\.(ts|tsx)$/.test(file))
      assert(
        !/https:\/\/(?:data-api\.binance|api\.ssi|openapi\.dnse)/.test(text),
        `${name}: provider endpoint belongs in config, not feature/source`,
      );
    if (file.endsWith('.css') && !file.endsWith('theme.css'))
      assert(!/#[0-9a-f]{3,8}\b/i.test(text), `${name}: use semantic color tokens`);
  }
}
assert(
  (await read('apps/web/src/app/theme.css')) === (await tokenCSS()),
  'Generated theme differs; run npm run tokens',
);
const tokens = JSON.parse(await read('config/theme/tokens.json'));
for (const [name, value] of Object.entries(tokens.layout))
  assert(/^\d+(?:\.\d+)?(?:px|rem)$/.test(value), `Invalid dimension ${name}`);
const luminance = (hex) => {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const contrast = (a, b) => {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
for (const fg of ['text', 'muted', 'accent', 'positive', 'negative', 'info'])
  for (const bg of ['bg', 'panel', 'panel-raised'])
    assert(
      contrast(tokens.color[fg], tokens.color[bg]) >= 4.5,
      `Insufficient text contrast: ${fg} on ${bg}`,
    );
assert(
  contrast(tokens.color['on-accent'], tokens.color.accent) >= 4.5,
  'Insufficient primary button contrast',
);
assert(
  (await read('apps/web/src/app/layout.css')) === (await layoutCSS()),
  'Generated responsive layout differs; run npm run tokens',
);
const responsive = JSON.parse(await read('config/responsive.json'));
assert(
  new Set(responsive.profiles.map((p) => p.id)).size === responsive.profiles.length,
  'Duplicate responsive profile IDs',
);
for (const profile of responsive.profiles)
  assert(
    [profile.width, profile.height].every((value) => Number.isInteger(value) && value > 0),
    'Invalid responsive profile size',
  );
for (const source of ['foundation.css', 'application.css'])
  assert(
    !/@media[^\{]*\b(?:min|max)-width:/.test(await read('apps/web/src/styles/' + source)),
    'Use responsive aliases, not duplicated breakpoint values',
  );
const schema = JSON.parse(await read('contracts/market-data.schema.json'));
const validator = new Ajv2020({ strict: false });
addFormats(validator);
validator.compile(schema);
const architecture = await read('docs/agents/architecture/UI_ARCHITECTURE.md');
const nav = await read('config/navigation.ts');
for (const match of nav.matchAll(/\bid:\s*['"]([a-z-]+)['"]/g))
  assert(architecture.includes('`' + match[1] + '`'), `Undocumented screen ${match[1]}`);
for (const skill of ['trading-ui', 'trading-data', 'trading-portfolio', 'trading-review']) {
  const file = `skills/${skill}/SKILL.md`,
    text = await read(file),
    front = text.match(/^---\n([\s\S]+?)\n---\n/);
  assert(Boolean(front), `${file}: frontmatter missing`);
  if (front) {
    assert(new RegExp(`^name: ${skill}$`, 'm').test(front[1]), `${file}: name mismatch`);
    assert(/^description: .+/m.test(front[1]), `${file}: description missing`);
  }
  assert(!/\[TODO:/.test(text), `${file}: unfinished scaffold`);
}
if (failures.length) {
  console.error(failures.map((f) => `FAIL ${f}`).join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `PASS project checks: ${files.length} source/doc files; human/agent docs; config/schema; tokens/contrast; routes; skills; runtime import boundaries.\nTypeScript, domain tests, real API verification and browser QA are separate gates.`,
  );
