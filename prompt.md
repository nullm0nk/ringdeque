# Initial implementation task — RingDeque 0.1.0

## Goal

Transform the local clone of `invertase/denque` into an independently branded,
release-ready JavaScript library provisionally named RingDeque. Keep the proven
circular-buffer design, deliver modern package interoperability, accurate types,
reliability fixes and excellent documentation, and minimize future maintenance.
Implement the work in the repository, not merely as a report or code snippets.

Read `AGENTS.md`, `context.md` and `ROADMAP.md` first. The owner has chosen a
staged release: v0.1.0 is the verified foundation; v0.2.0 is the next feature
release, focused on actual upstream requests. Do not implement or advertise
v0.2.0 features in this initial task. Preserve the public roadmap and make it
accessible from README. The roadmap is intent, not evidence of implementation.

Invocation authorizes local code, documentation, config, dependency setup,
tests, benchmarks and builds only. No commits, tags, pushes, registry writes,
credential use or deployment. After read-only discovery, make a concise plan
and execute milestones without waiting for routine approvals. Stop before a
rename on a confirmed package-name collision or unresolved material brand
conflict, and before release on unresolved licensing or serious correctness
issues. If tooling or network access is unavailable, complete safe local work
and state exactly what remains unverified.

## 1. Preflight and baseline

- Inspect actual `package.json`, lockfile, `index.js`, `index.d.ts`, tests,
  benchmarks, docs, `docs.json`, `.npmignore`, workflows, history and legal
  files. Check for user changes; do not assume the public master branch is
  identical to the clone. Inventory public methods, aliases, exported types,
  option semantics, dependency licenses, metadata, links, install hooks and
  release/upload jobs. Never execute inherited publishing or coverage uploads.
- Before `.git` is removed, record the exact original SHA and remote. Read
  `upstream-commit.txt` if provided or use HEAD only if it is demonstrably the
  original clone. Record the source version separately from the commit. Never
  infer a SHA from a version or substitute the current upstream HEAD. Unknown
  provenance is a release blocker; record it rather than fabricating evidence.
- Keep a pristine copy of the actual upstream baseline outside the working
  tree and all packaging inputs. Capture hashes or a file inventory if useful.
  Run baseline inherited unit tests and TS consumer tests in isolation after
  inspecting the old npm scripts and dev dependencies. Old Istanbul, Mocha,
  coverage tooling or TypeScript may fail on modern Node; use a safe compatible
  local test invocation if needed, record the adaptation, and retain assertions.
  Avoid running legacy install scripts. Record command, Node/npm versions,
  passing/failing/skipped counts and existing failures. Optional benchmark
  dependencies must not block core baseline tests.
- Capture a deterministic benchmark on the untouched implementation: FIFO
  churn, LIFO churn, both ends, wrapped indexed lookup, growth from empty,
  array construction, toArray, interior remove/splice and bounded overflow.
  Use fixed workloads and several sizes; save baseline outside the pack tree.
- Check `ringdeque` against the official npm registry using a read-only command
  such as `npm view ringdeque name version --json --registry=https://registry.npmjs.org/`
  and search GitHub/other registries and relevant brand/trademark sources.
  A similarly named `RingDeque` class in `@zakkster/lite-o1` is already known;
  assess confusion risk rather than assuming either a conflict or clearance.
  If a real conflict is found, stop before naming changes and request a new
  owner-approved name. If access is unavailable, use the provisional name for
  local work only, record unresolved checks, and block publication. Never reserve
  names or publish a placeholder.

## 2. Rebrand and preserve provenance

Use this initial naming map unless the owner supplies a replacement.

| Upstream identifier | New identifier |
| --- | --- |
| Denque (display brand) | RingDeque |
| `denque` (npm name and repository slug) | `ringdeque` |
| `Denque` (constructor and public type) | `RingDeque` |
| `IDenqueOptions` (declared options) | `RingDeque.Options` in CJS; `RingDequeOptions` named ESM type |
| `index.js` (canonical runtime) | `src/ringdeque.cjs` |
| `index.d.ts` | `src/ringdeque.d.cts` plus `src/index.d.mts` wrapper declarations |
| ESM entry (new) | `src/index.mjs` |

Inspect the real paths and adjust the map if required; document deviations.
Rename branded files, constructor/prototype references, imports, exports,
test/benchmark labels, examples, error text, docs site title/config, package
metadata, changelog, workflows, badges and support URLs consistently. Keep
ordinary deque terms, `_head`, `_tail`, and conventional API names (`push`,
`peekAt`, `size`, etc.). Do not rename the underlying algorithm or mechanical
terms to hide its origin. Preserve useful aliases including `get`, `peek` and
`peekFront` when present. No `denque` compatibility package or import shim.

Set `package.json` name `ringdeque`, version `0.1.0`, SPDX license `Apache-2.0`,
truthful description and keywords, independent entry points and Node engine
floor `>=22`. Document that tested LTS lines are 22, 24 and 26, not every future
or interim major implied by the floor. Keep runtime and peer dependencies empty.
Remove obsolete inherited metadata, old maintainer support/deploy destinations,
marketing claims about upstream's users, and misleading badges. Do not present
Invertase or upstream contributors as current maintainers of RingDeque. Preserve
original credit in legal/provenance files and add current maintainer metadata
only when the owner supplies it. Omit unknown repo/homepage/bugs URLs. No made-up
GitHub identity. Use a fresh independent changelog; retain relevant upstream
history separately, clearly labeled as historical. No fake release dates.

### Apache-2.0 compliance (before editing inherited files)

The public upstream LICENSE is Apache-2.0; its package metadata names Invertase
and Mike Diarmid (Salakar). Verify all attribution from the actual snapshot.
Keep the complete original license when valid and preserve all other applicable
legal notices. If it is incomplete, retain its attribution separately and
include the full official license from https://www.apache.org/licenses/LICENSE-2.0.txt.
Review any third-party materials in tests, benchmarks and docs. Do not copy
unlicensed code from issue discussions or unrelated implementations.

Create factual `UPSTREAM.md` and `NOTICE` (and preserve any upstream NOTICE and
other licenses that apply). Record original URL, exact SHA or unknown, source
version, original credit, changed files, independent maintenance and license.
Do not pretend a NOTICE existed upstream if none did. Add a clear attribution
section to README. Follow AGENTS.md for per-file modification notices in all
changed inherited files, including source, test, docs and configuration. JS/TS
can use a prominent comment, Markdown a visible note, YAML a comment. Plan
strict JSON handling before modifying it; a legal, descriptive metadata field
can hold a notice if its schema allows. Replace obsolete lockfiles by generating
a new lockfile from new inputs, not silently editing the old one; preserve old
lockfile evidence in the baseline. Review any inherited strict-format file
whose schema cannot accommodate a notice; resolve or block release. Never add
invalid syntax or rely solely on a central modification log. Preserve original
notices and do not invent copyright.

**Milestone check:** renamed code executes, tests run against the new identity,
license and provenance are intact, operational upstream links are gone, and
remaining upstream references are intentionally attributed or historical.

## 3. Modern module and type packaging

Keep the runtime as JavaScript. Do not port the circular buffer wholesale to
TypeScript or introduce a bundler as a required runtime or consumer dependency.
Use one canonical CommonJS constructor plus a tiny ESM forwarding module. This
preserves identity across mixed consumers without duplicating implementations.
The target public forms are:

```js
// CommonJS
const RingDeque = require('ringdeque');
const queue = new RingDeque([1, 2, 3]);
queue.shift(); // 1
```

```ts
// ESM / TypeScript (default import is supported as well)
import { RingDeque, type RingDequeOptions } from 'ringdeque';
const options: RingDequeOptions = { capacity: 10 };
const queue = new RingDeque<number>([1, 2, 3], options);
queue.push(4); // 4
queue.peekBack(); // 4
```

- Keep `module.exports = RingDeque` in the canonical `.cjs` implementation.
  `src/index.mjs` imports the CJS default and explicitly exports both named
  `RingDeque` and default. Do not add undocumented named CJS runtime exports.
  Tests must show ESM named/default and CJS constructor identity (`===`), shared
  prototypes and cross-entry `instanceof` within the same installation.
- Use explicit extensions, `type: commonjs`, root `main` and conditional
  `exports`. One recommended package metadata shape (paths can be adjusted
  together, not independently):

```json
{
  "type": "commonjs",
  "main": "./src/ringdeque.cjs",
  "types": "./src/ringdeque.d.cts",
  "exports": {
    ".": {
      "import": {
        "types": "./src/index.d.mts",
        "default": "./src/index.mjs"
      },
      "require": {
        "types": "./src/ringdeque.d.cts",
        "default": "./src/ringdeque.cjs"
      },
      "default": "./src/index.mjs"
    }
  }
}
```

  `types` conditions precede runtime defaults. Prefer only the documented root
  entry; do not expose arbitrary internal paths. Make intentional deep-import
  incompatibility explicit in the migration guide. Check actual modern npm,
  Node and TypeScript tooling; adjust the shape only with test evidence.
- Use a single canonical generic declaration in `.d.cts` using `export =
  RingDeque` and a merged namespace containing `Options` (no phantom runtime
  namespace members). `.d.mts` imports the same class declaration from the
  `.cjs` target and re-exports its named/default bindings and the type-only
  `RingDequeOptions = RingDeque.Options` alias. Type-test both without reliance
  on synthetic ESM exports or duplicate class declarations. Verify no need
  for `@types/ringdeque`, `@types/denque` or consumer dev dependencies.
- Resolve #40 with `readonly length`, accurate constructor/optional arguments
  and generics. Constructors accept empty/omitted input or a readonly array
  of T plus optional retention options; `undefined` as the first argument must
  work with options if verified. Do not add arbitrary iterable construction
  until v0.2.0. Prefer `T = unknown` for unspecialized empty construction,
  inference from populated arrays, explicit typed empty queues and no blanket
  `any`. Verify declaration behavior against real JavaScript (including sparse
  arrays: holes are read as undefined; document type limitations if necessary).
- Audit all methods in the actual runtime, including `peek` (not just the
  historical declaration), `peekAt`, `get`, `peekFront`, `peekBack`, `size`,
  `length`, `push`, `unshift`, `shift`, `pop`, `removeOne`, `remove`, `splice`,
  `clear`, `isEmpty`, `toArray`. Return `T | undefined` and `T[] | undefined`
  where behavior requires; handle no-argument `push`/`unshift` and the actual
  optional count semantics with truthful signatures. Preserve the distinction
  between omitting an item and explicitly inserting undefined. Do not describe
  `splice` as identical to Array.splice unless proven. Inherited `toString`
  is not a specialized queue method just because it appeared in old types.
- Create strict TypeScript positive and negative consumer fixtures, including
  `.mts` named/default/type imports, `.cts` import-equals require, NodeNext and
  bundler resolution; test inference, readonly length, option misuse, union
  types, explicit undefined, invalid element types, return types and omitted
  arguments. Use checked `@ts-expect-error` assertions only in intentional
  negative fixtures; verify correct diagnostics, not missing import failures.
  Include a type identity/interoperability fixture and use skipLibCheck=false.
  Specify the minimum TypeScript version actually tested. Type-only imports
  must not imply corresponding runtime exports. Test actual installed tarball.

Browser compatibility target: bundlers that support CJS-to-ESM interop, not a
native unbundled browser URL import. Keep core free of Node built-ins; run a
representative bundled browser smoke test using a reviewed dev-only tool and
real browser if available. If only a build can be tested, say exactly that,
not that browsers are supported. Deno/Bun compatibility is not a v0.1 release
promise. Do not publish to separate registries.

**Milestone check:** strict consumer typing, both module formats, constructor
identity, installed package resolution and all retained baseline tests pass.

## 4. Verify correctness and fix confirmed inherited defects

This is the substantive reliability work for v0.1.0. Keep the circular-buffer
architecture. Do not implement planned iteration, iterable construction,
`replaceAt`, `rotate`, allocation hint or removal-by-value APIs yet.

- Establish an independent simple reference model for valid inputs and an
  explicit API compatibility table for irregular inputs. Capture actual
  historical behavior separately; do not just reproduce mistakes in the model.
  Test empty, singleton, duplicate values, undefined, null, NaN, objects,
  symbols, negative indexing, invalid indices, and missing arguments.
- Reproduce #44 (retention of removed references). The public master already
  replaces the backing array in `clear` and clears many removed slots; do not
  claim all historical defects still exist. Inspect unused slots after each
  operation with unique object sentinels; distinguish live duplicates from
  stale copies. Test clear, pop/shift, removeOne/remove, splice, wrapped removal,
  resizing, capacity eviction, and subsequent regrowth. Assert logical order,
  valid ring indices, spare slot, correct mask and absence of retained removed
  references. Use deterministic structural checks rather than GC timing.
- The public master uses original logical and physical index variables in some
  interior-removal branches; prioritize negative-index and wrapped-buffer
  regression tests for `removeOne`, `remove` and `splice`. Treat observations
  as hypotheses until reproduced against the actual snapshot. Validate length,
  element order, removed items, no unintended overwrites and all remaining
  references. Test counts greater than remaining size, zero/omitted count,
  invalid count/index and insertion at the ends. Use bounded/time-limited tests
  for suspicious invalid inputs; do not let huge allocations/hangs exhaust
  resources. Document and fix invalid-input behavior only where necessary for
  safety/correctness; record intentional compatibility changes.
- Verify `capacity` remains the maximum retained item count under the documented
  bounded semantics, not backing allocation length. Inherited array construction
  may not enforce that bound; reproduce before deciding. If needed, correct
  constructor overflow consistently with sequential `push` (keep most recent
  items); verify push evicts front, unshift evicts back. Investigate zero,
  negative, noninteger, NaN, Infinity, overlarge limits and missing capacity.
  Prefer explicit documentation and targeted fixes over incidental new behavior;
  validate invalid configurations where needed, record chosen contract and tests.
  Verify interactions with splice, remove, clear and repeated overflow. Do not
  invent an unrelated bounded-queue policy or add `initialCapacity` now.
- Port and retain inherited tests and meaningful scenarios, using `node:test`
  and `node:assert/strict` or a justified maintained equivalent. Maintain an
  inherited-test mapping when changing harness. Change an inherited assertion
  only for renamed identifiers, proved bugs, or explicit approved semantics.
- Add deterministic regression tests first, then narrowly scoped fixes.
  Use fast-check with fixed seeds and bounded sizes/runs, mixed mutation
  sequences compared with an array model, shrinkable failures and clear
  replay commands. Include explicit ring-full/wrap/growth and shrink-threshold
  scenarios, since small random tests may never reach the latter. After each
  operation compare return value, logical contents, size, peeks, and structural
  invariants. Avoid reference checks that depend on nondeterministic GC.
- If a fix requires a substantial rewrite or incompatible semantics beyond
  the above, isolate the failing case, document impact and ask for an explicit
  decision before proceeding with that change. Serious unresolved corruption,
  retention or infinite-loop defects block release, not merely future work.

**Milestone check:** supported valid operations pass reference-model and ring
invariant tests; confirmed regressions are fixed or explicitly blocked; actual
compatibility differences are documented. No v0.2 methods added.

## 5. Tooling, documentation and public roadmap

- Use npm with a newly generated lockfile for the actual dev toolchain. Choose
  maintained, compatible, reviewed versions of ESLint, Prettier, TypeScript,
  fast-check, publint and `@arethetypeswrong/cli`, plus optional test-only
  browser tooling. Node's test runner avoids a redundant runner dependency.
  No global tools, unpinned `npx` execution, release automation or runtime
  dependencies. Review `npm audit` findings and advisories; do not blindly run
  `npm audit fix --force`. Use `npm ci --ignore-scripts` where practical and
  document any reviewed local install steps that are actually necessary.
- Provide scripts defined in AGENTS.md, including a reproducible packed-consumer
  check and a separate deterministic benchmark. `verify:package` validates
  pack metadata/exports/types; `test:pack` installs the actual tarball in clean
  consumers. Avoid dangerous `prepack`, `prepare`, `postinstall` or inherited
  release hooks; make `npm pack --ignore-scripts` work from a clean checkout.
  If a build becomes necessary, use an explicit documented `npm run build`.
- CI: test supported Node 22, 24 and 26 on Linux, with representative Windows
  and macOS smoke tests. Include lint, format, unit/property, strict types,
  packed-artifact tests and package checks. Use reviewed actions/pinned commits,
  read-only `contents` permissions and no registry tokens, publish jobs, OIDC
  grants or docs deployment. Add simple dependency update configuration for
  npm and Actions. Never claim CI passed unless observed.
- Rebrand existing useful docs, keep design notes and examples, remove upstream
  deployment config and credentials/donation links. Prefer maintainable Markdown
  docs over an unnecessary site generator. README should show npm install,
  ESM/TS and CJS usage, small queue/stack examples, capacity behavior, API summary,
  complexity, typing, link to API/migration/ROADMAP, license and upstream credit.
  Use only v0.1 APIs in executable initial examples. Do not add fake package
  links, downloads, CI badges, supported platforms or benchmark wins.
- Resolve documentation requests #38 (get/peek/size/length), #54 (import syntax)
  and #56 (unshift example/direction; inspect issue and docs if accessible).
  Audit every public method, argument, return, empty/undefined ambiguity,
  negative index, optional count, overflow, exceptions and complexity. Test
  examples as fixtures. Migration guide: `require('denque')` to
  `require('ringdeque')`, new named/default ESM forms, type changes, support floor,
  intended deep-import break and all verified behavioral corrections.
- Retain the supplied `ROADMAP.md`, adjust only with evidence/owner decisions,
  and link it prominently under "Why RingDeque?" and "Roadmap". Track requests
  #57, #48, #53, #42, #52 and iterable construction as explicit next-release work,
  with issue links, priority, proposed contracts and acceptance criteria. Keep
  #39/#49 as investigation. Explain that #40/#54/#38/#56 and confirmed #44 fixes
  belong to foundation. No future examples in README quickstart; future code in
  roadmap clearly marked illustrative. Never mark upstream issues resolved or
  imply their maintainers endorse this independent implementation.
- Add new CHANGELOG.md, CONTRIBUTING.md (local development), SECURITY.md with
  truthful reporting instructions or a pending-contact note, and UPSTREAM.md.
  Do not invent a maintainer contact. Archive upstream history in an explicitly
  named file. Provide a human release checklist including name/identity review,
  account security and npm Trusted Publishing setup after separate authorization.

## 6. Release-candidate validation

- Run and report exact installed Node/npm/TS versions, commands, unit/property
  test counts, lint/format, type positive/negative fixtures and package checks.
  Ensure no silently skipped original tests. Report platforms not actually run.
  Use `npm ci --ignore-scripts` in a clean verification copy; verify lockfile
  consistency and local scripts. No hidden network at package import time.
- Compare baseline and new runtime on the same machine, Node and workloads.
  Include array model or native array comparison only where semantics match.
  Warm up, repeat trials, consume outputs to avoid dead-code artifacts, report
  medians and raw data with seeds, size and machine. Investigate repeatable
  regressions (10% as a review trigger, not a universal hard gate). Include
  memory/reference-retention tests and separately measured growth behavior.
  Do not put flaky performance assertions in ordinary CI or recycle upstream
  historic benchmark figures as RingDeque results.
- Use a narrow `files` allowlist for runtime, both declaration formats, README,
  CHANGELOG, ROADMAP, LICENSE, NOTICE, UPSTREAM and any required legal text.
  Include standalone migration/API docs if README points to local paths and
  those paths should work in installed packages. Exclude baseline snapshots,
  AGENTS.md, context.md, prompt.md, private notes, node_modules, tests/fixtures,
  benchmark junk, credentials, `.npmrc`, archives and development caches.
  Inspect `npm pack --dry-run --json --ignore-scripts` and produce a real fresh
  tarball with `npm pack --ignore-scripts --json --pack-destination <temp-dir>`.
  Inspect the actual archive list, manifests, resolved exports, types and legal
  content. Report tarball size and checksum. Verify version/name/license/engines,
  no runtime or peer dependencies, no dev tools included, and no old package
  imports or hidden install scripts. Do not confuse dry-run with real pack.
- Run locally installed publint and Are the Types Wrong? against the package
  or tarball according to the tool's supported CLI. Confirm exports/type
  resolution for NodeNext and bundler. Investigate warnings, document justified
  unsupported legacy modes; do not hide real type/packaging faults.
- Install the tarball in a temporary directory outside source and baseline
  trees using npm with lifecycle scripts disabled. Verify actual resolved path,
  CJS, ESM default/named, mixed CJS/ESM identity and runtime examples, TS strict
  consumers, metadata and zero runtime dependency tree. Test separate consumer
  `package.json` types, not just local imports. Where network/setup permits,
  install pinned upstream denque separately in a throwaway consumer and verify
  both coexist independently; do not ship it or use it as a runtime wrapper.
  Verify no `denque` resolution from a RingDeque-only consumer. Run supported
  browser bundle check; report Deno/Bun as unverified unless explicitly tested.
- Scan source, docs, manifest, lockfile and packed artifact for `denque`, old
  constructor/type names, upstream URLs, legacy deployment/author metadata and
  brand case variants. Since `RingDeque` and `denque` are different strings but
  ordinary deque vocabulary is expected, review matches in context. Keep legal,
  migration, historical, roadmap, baseline and explicit attribution references;
  remove misleading operational references. Never delete original credit.
- Check upstream exact version/SHA and new dev tooling for known advisories
  (npm audit and GitHub Advisory/OSV where accessible). No findings is not proof
  of absence. Document sources and unresolved security concerns. Maintain an
  occasional upstream/fork advisory review even when upstream is archived.

## Done when / final handoff

Deliver a locally verified v0.1.0 release candidate, not a published npm package.
Report:

1. Actual naming map, exports, preserved methods, compatibility changes and
   intentionally retained attribution/issue references.
2. Type and module packaging, confirmed inherited bugs and regression evidence;
   distinguish corrected, already fixed upstream, not reproduced and unresolved.
3. Exact source SHA/version, license/NOTICE/modified-file audit, name-check
   evidence and current maintainer metadata status.
4. All executed commands, versions, tests, consumer checks and benchmark results,
   failures, skipped checks and supported-vs-untested environments.
5. Real tarball path, content/size/checksum, package validation and release blockers.
6. Public v0.2.0 roadmap: clearly pending feature requests and a next action to
   prepare `prompt-v0.2.0.md` after the v0.1 baseline, with a short design review.
7. Owner-only release checklist, including current npm Trusted Publishing and
   initial package creation procedure. Do not set up or use credentials, publish
   or modify registry state; first-release onboarding rules may change.

Update context.md with observed evidence and next actions. Leave the working
copy for owner review. If name, provenance, license, serious correctness or
critical packaging checks remain unresolved, label the build a candidate with
blockers rather than a ready-to-publish release. Do not commit, push or publish.
