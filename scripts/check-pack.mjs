import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run this check from npm scripts');
const mode = process.argv[2];
const release = mode === 'release';
const source = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (release) {
  assert.match(source.version, /^\d+\.\d+\.\d+$/);
  assert.equal(
    process.env.GITHUB_REF_NAME,
    'v' + source.version,
    'Release tag must match package.json',
  );
}
const temp = mkdtempSync(join(tmpdir(), 'ringdeque-pack-'));
const node = (args, cwd = root, capture = false) =>
  execFileSync(process.execPath, args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
const npm = (args, cwd, capture) => node([npmCli, ...args], cwd, capture);
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const allowed = [
  'CHANGELOG.md',
  'LICENSE',
  'NOTICE',
  'README.md',
  'ROADMAP.md',
  'UPSTREAM.md',
  'docs/API.md',
  'docs/MIGRATION.md',
  'package.json',
  'src/index.d.mts',
  'src/index.mjs',
  'src/ringdeque.cjs',
  'src/ringdeque.d.cts',
].sort();
const compiler = join(root, 'node_modules', 'typescript', 'bin', 'tsc');

function example(consumer, file, language, heading) {
  const source = readFileSync(
    join(consumer, 'node_modules', 'ringdeque', file),
    'utf8',
  );
  const start = '```' + language + '\n';
  const section = source
    .split('\n## ')
    .find((part) => part.startsWith(heading + '\n'));
  const block = section?.split(start)[1];
  assert.ok(block, `Missing ${language} example in ${file} under ${heading}`);
  return block.split('```')[0];
}

function installFixture(type, tarball) {
  const consumer = join(temp, type);
  mkdirSync(consumer);
  cpSync(join(root, 'test', 'consumers'), consumer, { recursive: true });
  writeFileSync(
    join(consumer, 'package.json'),
    JSON.stringify({ private: true, type }),
  );
  npm(
    [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--offline',
      tarball,
    ],
    consumer,
  );
  const installed = join(consumer, 'node_modules', 'ringdeque');
  assert.deepEqual(
    readdirSync(installed, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) =>
        relative(installed, join(entry.parentPath, entry.name))
          .split(sep)
          .join('/'),
      )
      .sort(),
    allowed,
  );
  const manifest = json(join(installed, 'package.json'));
  assert.equal(manifest.name, 'ringdeque');
  assert.equal(manifest.version, source.version);
  assert.equal(manifest.license, 'Apache-2.0');
  assert.equal(manifest.engines.node, '>=22');
  assert.deepEqual(Object.keys(manifest.exports), ['.']);
  for (const field of [
    'dependencies',
    'optionalDependencies',
    'peerDependencies',
    'bundledDependencies',
  ]) {
    assert.equal(manifest[field], undefined);
  }
  for (const hook of [
    'preinstall',
    'install',
    'postinstall',
    'prepare',
    'prepack',
    'postpack',
  ]) {
    assert.equal(manifest.scripts[hook], undefined);
  }
  assert.deepEqual(
    Object.keys(json(join(consumer, 'package-lock.json')).packages).sort(),
    ['', 'node_modules/ringdeque'],
  );
  for (const file of ['LICENSE', 'NOTICE', 'UPSTREAM.md']) {
    assert.deepEqual(
      readFileSync(join(installed, file)),
      readFileSync(join(root, file)),
    );
  }
  return consumer;
}

try {
  const packArgs = [
    'pack',
    '--ignore-scripts',
    '--json',
    '--pack-destination',
    temp,
  ];
  const plan = Object.values(
    JSON.parse(npm([...packArgs, '--dry-run'], root, true)),
  )[0];
  const pack = Object.values(JSON.parse(npm(packArgs, root, true)))[0];
  for (const report of [plan, pack]) {
    assert.deepEqual(report.files.map((file) => file.path).sort(), allowed);
  }
  const tarball = join(temp, pack.filename);
  if (release || mode === 'verify') {
    node([
      join(root, 'node_modules', 'publint', 'src', 'cli.js'),
      '--strict',
      tarball,
    ]);
    node([
      join(
        root,
        'node_modules',
        '@arethetypeswrong',
        'cli',
        'dist',
        'index.js',
      ),
      '--profile',
      'node16',
      '--no-definitely-typed',
      tarball,
    ]);
  }
  const cjs = installFixture('commonjs', tarball);
  const esm = installFixture('module', tarball);
  if (release || mode === 'deno') {
    const deno = join(root, 'node_modules', 'deno', 'bin.cjs');
    node([deno, '--version'], esm);
    writeFileSync(
      join(esm, 'readme-deno.ts'),
      example(esm, 'README.md', 'ts', 'Deno'),
    );
    for (const fixture of ['deno.ts', 'readme-deno.ts']) {
      node(
        [
          deno,
          'run',
          '--check',
          '--cached-only',
          '--node-modules-dir=manual',
          fixture,
        ],
        esm,
      );
    }
  }
  if (release || mode === 'types') {
    writeFileSync(
      join(esm, 'readme.mts'),
      example(esm, 'README.md', 'ts', 'Usage'),
    );
    const strict = [
      '--strict',
      '--skipLibCheck',
      'false',
      '--noEmit',
      '--target',
      'es2022',
    ];
    for (const dir of [cjs, esm]) {
      node(
        [
          compiler,
          ...strict,
          '--module',
          'nodenext',
          '--moduleResolution',
          'nodenext',
          'module.mts',
          'commonjs.cts',
          'inherited.cts',
          'invalid.mts',
          'invalid.cts',
        ],
        dir,
      );
    }
    node(
      [
        compiler,
        ...strict,
        '--module',
        'esnext',
        '--moduleResolution',
        'bundler',
        'bundler.ts',
        'readme.mts',
        'invalid.mts',
      ],
      esm,
    );
  }
  if (release || mode === 'runtime') {
    node(['runtime.cjs'], cjs);
    node(['runtime.mjs'], esm);
    const readme = example(cjs, 'README.md', 'js', 'Usage');
    writeFileSync(
      join(cjs, 'readme.cjs'),
      readme +
        "require('node:assert/strict').deepEqual([queue.toArray(), stack.toArray()], [[2, 3], ['first']]);",
    );
    node(['readme.cjs'], cjs);
    const api = example(cjs, 'docs/API.md', 'js', 'Ends and reads');
    writeFileSync(
      join(cjs, 'api.cjs'),
      "const RingDeque = require('ringdeque');\n" +
        api +
        "require('node:assert/strict').deepEqual([queue.toArray(), queue.peek(), queue.get(-1)], [[1, 2, 3], 1, 3]);",
    );
    node(['api.cjs'], cjs);
    node(
      [
        '-e',
        example(cjs, 'README.md', 'js', 'Iteration and rotation') +
          "require('node:assert/strict').deepEqual([...turns], ['Lee', 'Jo', 'Ada']);",
      ],
      cjs,
    );
    node(
      [
        '-e',
        "const RingDeque = require('ringdeque');\n" +
          example(cjs, 'docs/API.md', 'js', 'First-match deletion') +
          "require('node:assert/strict').deepEqual(jobs.toArray(), [{id:12},{id:8}]);",
      ],
      cjs,
    );
    node(
      [
        '-e',
        example(cjs, 'README.md', 'js', 'Reserving space and removing jobs') +
          "require('node:assert/strict').equal(jobs.length, 0);",
      ],
      cjs,
    );
    const bundle = join(esm, 'browser.js');
    await build({
      entryPoints: [join(esm, 'browser.mjs')],
      bundle: true,
      platform: 'browser',
      format: 'iife',
      outfile: bundle,
    });
    console.log('Browser-target bundle built with esbuild.');
    if (process.env.RINGDEQUE_CHROMIUM) {
      const page = join(esm, 'browser.html');
      writeFileSync(
        page,
        '<!doctype html><body><script src="browser.js"></script></body>',
      );
      const result = execFileSync(
        process.env.RINGDEQUE_CHROMIUM,
        [
          '--headless',
          '--no-sandbox',
          '--disable-gpu',
          '--dump-dom',
          pathToFileURL(page).href,
        ],
        { encoding: 'utf8', timeout: 30000 },
      );
      assert.match(result, /<body>ringdeque-browser-ok<\/body>/);
      console.log('Browser runtime smoke passed in Chromium.');
    }
    if (process.env.RINGDEQUE_COEXIST === '1') {
      npm(
        [
          'install',
          '--ignore-scripts',
          '--no-audit',
          '--no-fund',
          'denque@2.1.0',
        ],
        cjs,
      );
      node(
        [
          '-e',
          "const assert = require('node:assert/strict'); const R = require('ringdeque'); const D = require('denque'); assert.notEqual(R, D); assert.ok(!(new R() instanceof D)); assert.equal(new R([1]).shift(), new D([1]).shift());",
        ],
        cjs,
      );
      console.log('Coexistence with Denque 2.1.0 verified.');
    }
  }
  if (release) {
    const output = join(root, 'dist');
    mkdirSync(output, { recursive: true });
    cpSync(tarball, join(output, 'ringdeque.tgz'));
  }
  console.log(
    `${mode} passed for ${pack.filename} (${pack.size} bytes, ${pack.integrity}).`,
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
