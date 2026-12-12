# Project context and handoff — RingDeque

Last updated: 2026-12-12 after local v0.1.0 candidate validation.
Sections 1–7 retain historical planning context. Section 8 records the observed
baseline, implementation, and release status.

This file is portable context for ChatGPT and Codex. It is not a substitute for
inspecting the actual repository. AGENTS.md governs durable engineering rules;
prompt.md defines the initial task; ROADMAP.md is the public release plan.
Reconcile this file with actual evidence and newer owner instructions.

## 1. Portfolio objective and precedent

The owner is building a small portfolio of independently branded developer
libraries on PyPI and npm by legally adapting mature, popular open-source
projects. Prioritize permissive licensing, concrete adoption signals, useful
new features, zero or very few runtime dependencies, deterministic in-memory
operations and solo maintainability. Avoid security-critical systems, protocols,
authentication, native modules, untrusted parsers, heavyweight frameworks and
external-service coupling. New names do not inherit upstream downloads, stars,
dependents or reputation. A project must have a reason to exist beyond rebranding.

The first project was Ranked Collections (`rankedcollections`), an Apache-2.0
independent derivative of Grant Jenks's `sortedcontainers`. Its handoff used
AGENTS.md, prompt.md and context.md, with full rebranding, typing, range-count
APIs, baseline tests, benchmarking and artifact validation. The owner reports
Ranked Collections is now live on GitHub and PyPI and was exactly what they
wanted. That is an owner-reported outcome, not an independently inspected release.
Reuse the workflow, not Python-specific commands or presumed test results.

The prior npm shortlist included `clsx`, `picocolors`, `yocto-queue`,
`fast-deep-equal`, `kleur`, `dequal`, `pretty-bytes`, `slugify`, and later
`denque`, `tinyqueue`, `quick-lru`. The owner selected Denque as the second
portfolio project. Reuse the small, stable in-memory collection specialization.
Do not fork the rest of the shortlist automatically.

## 2. Why Denque

- Upstream: https://github.com/invertase/denque
- Registry: https://www.npmjs.com/package/denque
- Upstream docs: https://docs.page/invertase/denque
- License: Apache-2.0, confirmed on the public master repository and manifest.
- Public master package.json reported 2.1.0 at research time. The npm registry
  page was not accessible through the research tool, so the latest published
  version and weekly downloads were not independently reconfirmed in this task.
  Earlier discussion estimated tens of millions of downloads per week; do not
  repeat it as a verified present metric or adoption forecast.
- GitHub reports the repository archived on 2026-03-24 and read-only, with 12
  open issues on 2026-12-12. This is a strong maintenance/differentiation signal,
  not evidence of a transfer of ownership or approval from upstream.
- Public master has `index.js`, `index.d.ts`, `package.json`, `package-lock.json`,
  `test/`, `benchmark/`, `docs/`, `docs.json`, `.npmignore`, LICENSE and workflows.
  It is compact JavaScript with no runtime dependencies and existing generic
  declarations. Old dev tooling includes Mocha, Istanbul, coverage upload,
  TypeScript and benchmarks. The manifest targets legacy Node >=0.10.
- Upstream package metadata credits Invertase and Mike Diarmid (Salakar).
  Preserve actual snapshot notices and contributor credit. Exact copyright
  holders and all applicable licenses still require the clone-level audit.
- The implementation is a resizable, power-of-two ring with head, tail, mask
  and a spare slot. `capacity` is a logical retention bound, not preallocation.
  End operations are amortized constant-time; index access is constant-time;
  copying, resizing and interior changes may be linear. Do not reproduce
  upstream's unqualified constant-time or fastest claims.
- Public master `_fromArray` already preallocates from input length, `clear`
  replaces the backing array, and pop/shift clear removed slots. #42 and #44
  discussions concern earlier behavior in part; inspect the actual snapshot
  rather than treating issue descriptions as current confirmed bugs.
- Source inspection suggests targeted negative-index, wrapped interior removal,
  oversized count and bounded construction tests are useful. These are
  hypotheses, not reproduced findings. Existing declarations may omit `peek`,
  overstate `remove` return type and declare length writable; verify actual
  source/test behavior before correcting.

## 3. Decisions for staged releases

The owner wants outstanding feature requests to become planned next-version
work after a short design phase. This supersedes the earlier suggestion to add
iterator and index replacement in the first release. The following are the
concrete proposed product choices to guide Codex, not shipped functionality.

| Item | Decision |
| --- | --- |
| Display brand | RingDeque (provisional) |
| npm name / repo slug | `ringdeque` (provisional) |
| Constructor | `RingDeque<T>` |
| Initial version | `0.1.0` |
| License | Apache-2.0 |
| Runtime | JavaScript, one canonical CJS ring implementation |
| Entry points | Direct CJS constructor, ESM named and default exports sharing identity |
| Typing | Bundled `.d.cts` and `.d.mts`, strict tested consumer types |
| Node target | Tested LTS 22, 24, 26; engines floor >=22 |
| Browser target | Bundler interoperability, only claim verified behavior |
| Runtime / peer dependencies | None |
| Dev tools | npm lockfile, node:test, fast-check, TypeScript, ESLint, Prettier, publint, ATTW |
| v0.1.0 improvements | Modern imports, type fixes, verified correctness/reference-retention fixes, docs and packaging |
| v0.2.0 next feature release | Iteration, iterable construction, replaceAt, rotate; allocation hint and removal by value after design/benchmark gates |
| CI | Node LTS matrix, platform smoke checks, no publication |
| Publication | Owner-controlled after review, initial npm onboarding + Trusted Publishing when supported |

Naming caveat: exact npm registry and package pages for `ringdeque` were
inaccessible during research. Web search did identify a `RingDeque` class in
another npm package, `@zakkster/lite-o1`, implementing a fixed-capacity numeric
ring. This is not evidence of an exact npm-name collision, but is a real
similar-name signal to investigate before release. Keep working name provisional;
check `npm view ringdeque` against the public registry, GitHub and relevant
trademarks/brand confusion. No reservation or clearance was performed. If an
actual conflict is found, ask the owner for an alternative and update naming map,
imports, metadata and docs together. Owner identity, GitHub URL and support
contact are not provided. Do not fabricate them or reuse upstream as new support.

The module strategy deliberately preserves the existing JS hot path. A tiny
ESM facade provides named/default imports without separate copies of the class.
Separate declaration formats refer to one canonical generic constructor. Initial
release is not a rewrite, nor a renamed-only package: packaging/type ergonomics,
documented behavior and reproducible correctness fixes are valuable in themselves.

## 4. Community issue traceability

As of the research date, the upstream issue list shows all of these as open.
Status in this table is the independent RingDeque plan, not upstream status.
Detailed proposed contracts and acceptance checks live in ROADMAP.md.

| Upstream issue | Request or concern | RingDeque target |
| --- | --- | --- |
| [#40](https://github.com/invertase/denque/issues/40) | Readonly length and simpler optional arguments | v0.1.0 type audit and fix |
| [#54](https://github.com/invertase/denque/issues/54) | Modern import examples | v0.1.0 ESM/CJS + docs |
| [#38](https://github.com/invertase/denque/issues/38) | Document get, peek, size, length | v0.1.0 |
| [#56](https://github.com/invertase/denque/issues/56) | Incorrect unshift docs (issue list title verified; full issue page unavailable) | v0.1.0 verify examples |
| [#44](https://github.com/invertase/denque/issues/44) | Removed-reference retention inconsistency | v0.1.0 reproduction and fixes where needed |
| [#57](https://github.com/invertase/denque/issues/57) | Iterable/spread interface | v0.2.0 P0 |
| Independent extension of #57 | Iterable constructor | v0.2.0 P0 |
| [#48](https://github.com/invertase/denque/issues/48) | Replace existing element at index | v0.2.0 P0 |
| [#53](https://github.com/invertase/denque/issues/53) | Python-style rotation | v0.2.0 P0 |
| [#42](https://github.com/invertase/denque/issues/42) | Initial backing allocation hint | v0.2.0 P1, benchmark-gated |
| [#52](https://github.com/invertase/denque/issues/52) | Guidance for removing by value or object ID | v0.2.0 P1 design review |
| [#39](https://github.com/invertase/denque/issues/39) | Deno imports | Compatibility investigation |
| [#49](https://github.com/invertase/denque/issues/49) | js-sdsl comparison benchmark | Optional benchmark expansion |

After v0.1.0, plan the actual v0.2 API from ROADMAP.md with the owner. Create a
separate `prompt-v0.2.0.md`; capture verified baseline version, test results and
benchmarks. Prioritize the four P0 items, decide initial allocation bounds and
predicate reentrancy, and implement agreed features with regression and consumer
checks. Do not implement them during the initial prompt, claim they already
exist, close upstream issues or contact issue authors without authorization.
Keep the roadmap public so the purpose and future maintenance path are clear.

## 5. Legal and distribution principles

Apache-2.0 permits modification and redistribution subject to its terms. It does
not transfer upstream copyright or grant general trademark permission. Preserve
complete license, applicable notices, prominent modification notices in changed
inherited files and factual upstream credit; audit the actual npm tarball.
Do not invent original authorship, endorsement, copyright, affiliation or
maintainer identity. Registry availability is distinct from brand clearance.
Issue descriptions inform independently written features; do not copy snippets,
PRs or external code without checking licensing. Follow AGENTS.md for blockers.

Use independent releases and a fresh npm listing rather than attempting to
obtain the Denque listing or create a misleadingly similar typo package. Review
current npm policy, 2FA, first-publish and Trusted Publishing requirements
before release. Trusted Publishing is not assumed to be configured or available
for a never-published name; owner handles onboarding after explicit review.
No publishing action is authorized by these files. Licensing guidance is general
research, not an individualized legal opinion or a completed audit.

## 6. Start and resume

Before removing Git metadata from the new clone, capture the original SHA:

```sh
git clone https://github.com/invertase/denque.git ringdeque
cd ringdeque
git rev-parse HEAD > upstream-commit.txt
```

Keep a backup of the pristine checkout or exact commit reference. The owner may
remove the clone's `.git` directory themselves and initialize a new repository
later. Codex must not do so automatically. Removing metadata does not remove
license obligations. If the SHA is missing, recover it from reliable original
checkout evidence before release, not from the version alone.

Copy AGENTS.md, prompt.md, context.md and ROADMAP.md into the clone root. Start
Codex from that directory (especially if there is no Git root). Invoke:

> Read AGENTS.md, context.md, ROADMAP.md and prompt.md. Execute the v0.1.0
> implementation task in prompt.md, including the complete rebrand, typing,
> packaging, correctness review, regression fixes and local validation. Preserve
> the v0.2.0 feature roadmap, but do not implement its new APIs yet. Update
> context.md with observed results. Do not commit, push, publish, deploy or
> erase upstream attribution.

AGENTS.md is auto-discovered by Codex; explicitly refer to the other task files.
For a new ChatGPT session, attach the latest context, AGENTS.md, task, roadmap
and relevant implementation evidence. Do not assume a chat can see local files.

After release candidate review and eventual authorized publication of v0.1.0,
start the next task with: "Read the current repository, context.md and
ROADMAP.md. Plan v0.2.0 from the verified baseline and the upstream request
backlog. Propose the exact API contracts, tests and performance trade-offs,
prepare prompt-v0.2.0.md, and obtain approval before executing it."

## 7. Research links (accessed 2026-12-12)

- Repository and archive/issue list: https://github.com/invertase/denque and
  https://github.com/invertase/denque/issues
- Source: https://raw.githubusercontent.com/invertase/denque/master/index.js
- Types: https://raw.githubusercontent.com/invertase/denque/master/index.d.ts
- Manifest: https://raw.githubusercontent.com/invertase/denque/master/package.json
- License: https://raw.githubusercontent.com/invertase/denque/master/LICENSE
- Specific issue URLs in section 4 / ROADMAP.md; #56 body could not be fetched.
- Similar name: https://www.npmjs.com/package/@zakkster/lite-o1
- Node LTS schedule: https://github.com/nodejs/Release
- Module resolution and package exports: https://nodejs.org/api/packages.html
- npm pack: https://docs.npmjs.com/cli/v11/commands/npm-pack/
- npm Trusted Publishing: https://docs.npmjs.com/trusted-publishers/
- Apache-2.0 official license: https://www.apache.org/licenses/LICENSE-2.0

References for Codex to recheck during implementation/release (not independently
validated in this planning turn):

- TypeScript module resolution: https://www.typescriptlang.org/docs/handbook/modules/reference.html
- publint: https://publint.dev/
- Are the Types Wrong?: https://arethetypeswrong.github.io/
- npm policies: https://docs.npmjs.com/policies/
- Advisory databases: https://osv.dev/ and https://github.com/advisories
- AGENTS.md discovery: https://developers.openai.com/codex/guides/agents-md

## 8. Observed v0.1.0 candidate results

### Provenance and release status

The RingDeque worktree began at `0f07cd9` with only a generic Apache license
tracked and four supplied planning files. The owner identified the clean
reference checkout at `/home/user/git/acme/reference/denque`. Its `origin` is
`https://github.com/invertase/denque.git`, and its HEAD is Denque 2.1.0 at
`539105bb57854e997dd469221cdc52a0ad80e0a2`. An independent clone of tag
`v2.1.0` resolved to the same commit. The reference checkout stayed clean. The
isolated baseline is `/tmp/ringdeque-upstream`, with a pristine archive extracted
under `/tmp/ringdeque-pristine.*`.

The upstream LICENSE is the complete Apache-2.0 text with the Invertase
Limited copyright. RingDeque ships that exact file, confirmed with `cmp`.
The source snapshot contained no upstream NOTICE or separate license. NOTICE
is newly authored, UPSTREAM.md records original author and contributor credit
and modified-file notices, and the historical release notes are archived in
UPSTREAM-CHANGELOG.md. Modified inherited source, declaration, configuration,
docs and tests carry notices in valid file syntax. The npm lockfile was
generated from the new manifest with lifecycle scripts disabled. The retained
Denque references are attribution, migration, tests or issue links.

On 2026-12-12 the official registry returned E404 to
`npm view ringdeque name version --json --registry=https://registry.npmjs.org/`.
Name searches found the distinct [RingDeque class on npm](https://www.npmjs.com/search?q=keywords%3Aringdeque),
an [exact-name Python ring-buffer deque](https://pypi.org/project/ringdeque/),
and a [Go subpackage](https://pkg.go.dev/z.gfire.dev/gvx/pkg/ringdeque).
The exact PyPI match and similar npm class warrant owner brand review. Registry
and web searches did not establish trademark clearance. The name remains
provisional. Owner identity, verified repository/support URLs and a private
reporting contact are pending. The candidate is local and unpublished. See the
owner release checklist in CONTRIBUTING.md. The user's standing instruction to
commit after changes supersedes the original brief's local no-commit language.

### Rebrand and API

The package is `ringdeque@0.1.0`, with one canonical RingDeque constructor in
`src/ringdeque.cjs`. The ESM wrapper explicitly exports the same object as both
named and default. CommonJS exports the constructor directly. Both declarations
share the generic class and expose options as `RingDeque.Options` in CommonJS
and `RingDequeOptions` in ESM. The root export includes separate type conditions;
the documented Node engine floor is 22. There are zero runtime or peer
dependencies. The public methods and aliases are listed in docs/API.md. No
v0.2.0 proposal was implemented.

| Behavior | Denque 2.1.0 evidence and RingDeque result |
| --- | --- |
| Negative interior single removal | `removeOne(-2)` in six objects returned the intended item but corrupted the remaining order. RingDeque moves from the normalized logical index. |
| Reference retention (#44) | Bulk front/back paths and wrapped interior deletion could leave object references in unused slots. The baseline front and wrapped cases reproduced stale objects. RingDeque checks every unused slot against a separate array model. Upstream clear, ordinary pop/shift, wrapped growth and the tested shrink scenario already passed direct retention checks or inherited behavior. |
| Splice indices and counts | Out-of-range negative splice and oversized replacement could throw invalid array length errors. Bounded normalization, preflight, and shared ring edits now handle those cases. Omitted or explicitly undefined count removes one. Zero with no insertion returns undefined, and positive count at the end with insertion appends and returns undefined. |
| Bounded construction and edits | The baseline held all six inputs with capacity four. RingDeque keeps the newest four and continues to evict from the opposite end on push/unshift. Splice applies overflow after the edit, using the original insertion side, including front-side empty insertion. |
| Irregular counts and capacity | Nonnumeric counts previously went through coercion and fractions could throw or enter inconsistent paths. Invalid counts now return undefined without mutation. Infinity clamps; capacity zero and Infinity remain unbounded. Invalid capacity throws RangeError. |
| Invalid index types and sizes | A Symbol index threw a conversion error upstream. RingDeque rejects nonnumeric and out-of-range indices without mutating. Bitmask operations stay within a 2^30-slot ring with one spare slot. |
| Documentation issue follow-up | #38, #40 and #54 informed the aliases, types and imports. #56's issue body confirmed the upstream unshift example had extraneous values and used inherited object toString. The checked RingDeque example uses toArray. |

### Validation

The isolated baseline ran `npm ci --ignore-scripts --no-audit`, then
`node node_modules/mocha/bin/_mocha test/denque.js` (52 passing) and
`./node_modules/.bin/tsc -p test/type/tsconfig.json` (TypeScript 3.9.7,
passed). A preliminary node:test harness attempt passed 51 tests and failed
one at Mocha's `this.timeout()` call. The port explicitly maps that timeout.
Before changing the runtime, the seven original regression groups were run
with `RINGDEQUE_BASELINE=/home/user/git/acme/reference/denque/index.js node
--test test/regressions.cjs` (then filename; now `test/regressions.test.cjs`).
Six failed against the reference. The wrapped-growth/shrink scenario passed.

Separate clean copies ran `npm ci --ignore-scripts`, `npm run lint`,
`npm run format:check`, `npm test`, `npm run test:types`,
`npm run verify:package`, and `npm run test:pack`.

| Linux x64 Node | npm | Result |
| --- | --- | --- |
| 22.24.0 | 10.9.11 | All checks passed |
| 24.24.0 | 11.21.3 | All checks passed |
| 26.15.0 | 12.2.3 | All checks passed, also Chromium and Denque coexistence |

Runtime total on each line was 65 tests across 14 inherited suites and
additional standalone tests, with zero failures or skips. It includes all 52
inherited tests, eight focused regression tests, and five seeded property
tests at 200 sequences per capacity, for 1,000 model sequences. Deliberate
negative type assertions and positive consumers passed with strict TypeScript
6.0.3, `skipLibCheck: false`, NodeNext and bundler resolution. This is the
earliest TypeScript version tested here. Installed CJS/ESM entry points,
identity and cross-entry instanceof passed, alongside README/API examples.
publint 0.3.25 passed in strict mode, and Are the Types Wrong? 0.18.5 passed
modern CJS, ESM and bundler checks using its node16 profile. Legacy Node10
resolution is outside the support target. esbuild 0.28.2 built the target
bundle across the matrix and Chrome for Testing 159.0.8154.6 ran the browser
smoke. The Chromium invocation emitted a desktop portal warning and the
assertions passed. Coexistence was tested with registry Denque 2.1.0 in an
isolated consumer, and the RingDeque-only consumer could not resolve Denque.

Other locked tools are ESLint 10.17.0, Prettier 3.10.2 and fast-check 4.11.0.
No dependency lifecycle scripts were run. esbuild used its installed optional
platform binary. `npm audit --json` reported zero vulnerabilities for the
current lockfile. The GitHub global advisory API for `denque@2.1.0` and the
OSV npm package/version query returned no matches. Continue periodic review.
The workflow is configured for Linux Node 22/24/26 and Windows/macOS Node 24.
Hosted CI, Windows, macOS, other browsers, Deno and Bun remain unverified.

### Performance

Executed `npm run bench` and two runs of `npm run bench --
/home/user/git/acme/reference/denque/index.js`, plus a CPU-affinity diagnostic.
The harness runs each implementation and workload in a separate process,
uses matching checksums, reports cumulative trial milliseconds, and excludes
setup from timing. Linux x64, AMD Ryzen 5 5600G, Node 26.15.0, seed 1739,
eight warmup trials and nine measured trials per case. Sizes are 1,024 and
16,384 with repetitions targeting 300,000 inputs per trial. The lookup setup
advances both ring cursors until the buffer wraps. The logs and JSONL samples
are under `/tmp/ringdeque-v0.1.0/`. The initial comparison used the same
process for both constructors and was noisy. Subsequent runs isolated the
constructors and simplified size and end bookkeeping before rechecking.
The 16,384 bounded overflow workload was 20% and 24% slower in the two
unconstrained runs and 11% slower in the affinity run. The large LIFO result
was just under 10% slower in the first two runs and faster in the affinity
run. Other results fluctuated. The overflow regression remains a performance
review item, with no release-wide speed claim. In both unconstrained runs the
interior edit workloads took substantially less time and matched checksums.

Medians in milliseconds, Denque / RingDeque in each cell.

| Workload | Size | Run 1 | Run 2 |
| --- | ---: | ---: | ---: |
| fifo | 1024 | 1.5880 / 1.5943 | 2.1910 / 1.6070 |
| lifo | 1024 | 1.4750 / 2.1878 | 1.5283 / 1.5106 |
| bothEnds | 1024 | 3.3219 / 2.7311 | 3.1944 / 2.6082 |
| lookup | 1024 | 2.1522 / 1.3779 | 1.5103 / 1.4631 |
| growth | 1024 | 2.4986 / 2.7750 | 3.3038 / 3.0599 |
| construction | 1024 | 1.0785 / 0.5897 | 0.7067 / 0.7509 |
| toArray | 1024 | 0.0716 / 0.0630 | 0.2478 / 0.0660 |
| interior | 1024 | 1.1784 / 0.2133 | 1.4227 / 0.1320 |
| bounded | 1024 | 1.9963 / 1.7399 | 1.9647 / 1.6925 |
| fifo | 16384 | 1.6876 / 2.0091 | 2.0178 / 1.7919 |
| lifo | 16384 | 1.3999 / 1.5403 | 1.4004 / 1.5341 |
| bothEnds | 16384 | 3.5543 / 3.0784 | 3.4716 / 2.6536 |
| lookup | 16384 | 2.0749 / 1.5752 | 1.8967 / 1.5676 |
| growth | 16384 | 2.6594 / 3.9921 | 2.5748 / 2.7677 |
| construction | 16384 | 1.1195 / 1.1090 | 1.2688 / 0.7892 |
| toArray | 16384 | 0.2038 / 0.1673 | 0.0857 / 0.1572 |
| interior | 16384 | 1.1503 / 0.1044 | 1.3973 / 0.0934 |
| bounded | 16384 | 1.2968 / 1.5605 | 1.3106 / 1.6264 |

### Candidate artifact

- `/tmp/ringdeque-v0.1.0/ringdeque-0.1.0.tgz` from `npm pack --ignore-scripts --json --pack-destination /tmp/ringdeque-v0.1.0`, using npm 12.2.3.
- 15,873 bytes compressed, 50,212 unpacked, 13 entries.
- SHA-256 `1327526a86edcfb4597614a5d89d33e307f6400de4091e774015fd6f591baa15`.
- npm integrity `sha512-MDLKyQX04aZEnUeJUS6pAC0lACOuvVTtBImM3MLIZgH+l69GfPwjPpeZHb4ct4KRN12aPsHb3GLxezmkRpPW/Q==`.
- Inspected with dry-run JSON, actual npm pack metadata, `tar -tzf` and temporary
  installs. The archive contains README, CHANGELOG, ROADMAP, API and migration
  docs, LICENSE, NOTICE, UPSTREAM, package.json, two runtime files and two
  declaration files. The package contains no dev tooling, tests, private notes,
  inherited deployment configuration or lifecycle hooks.

Next owner action is name and publication review following CONTRIBUTING.md.
After the foundation review, prepare and approve a separate
`prompt-v0.2.0.md` covering iteration, iterable construction, replacement and
rotation, with the allocation and value-removal proposals still gated by their
roadmap criteria.

### Hosted CI follow-up

[Run 48986318908](https://github.com/nullm0nk/ringdeque/actions/runs/48986318908)
passed Linux Node 22/24/26 and macOS Node 24 at 6c90309. Windows Node 24
failed at format:check after lint passed. A Linux checkout with Git
core.autocrlf=true reproduced 31 Prettier warnings. With .gitattributes
enforcing LF for text, a fresh checkout under that Git setting passed
npm ci --ignore-scripts and all six workflow checks on Node 24.24.0.
Hosted Windows confirmation is pending.

### GitHub release automation

The owner reported the Windows follow-up passed. Added reusable integration
and tag-driven publish workflows, GitHub metadata, and a single-artifact
release check. See CONTRIBUTING.md for the owner setup. The first v0.1.0
tag uses npm staging with manual approval. Later stable tags use Trusted
Publishing. The earlier candidate checksum predates the metadata changes.
Local checks passed with actionlint 1.7.9, ESLint, Prettier, 65 runtime tests,
packed release checks, and npm staging and publishing dry runs on Node 26.
A mismatched tag failed as intended. A temporary clean copy passed the
0.1.1 version bump, packed release check and publication dry run.
Hosted release execution and registry authentication await owner setup.

### v0.1.1 publishing rehearsal

The registry confirmed 0.1.0 as latest, published December 12, 2026. The
owner confirmed removal of the bootstrap token and GitHub secret. Prepared
0.1.1 with updated docs, badges and an OIDC-only publish job. The version
is already in both manifests. Push main before tagging the verified commit.
Node 26.15.0 and npm 12.2.3 passed clean install, lint, formatting, 65 tests,
actionlint, the v0.1.1 release check and a public npm publish dry run using
the verified 13-file archive. Live OIDC validation requires the hosted release.

### v0.2.0 scope review

npm reported 0.1.1 as latest. The local v0.1.1 tag resolves to
7d1ce282fd6d6fc1ef9961bc6ee53f0985fbadd7. All 65 tests passed with zero
skips. The proposed scope in prompt-v0.2.0.md awaits owner approval.

Baseline npm run bench on Linux x64, Ryzen 5 5600G, Node 26.15.0, seed 1739,
eight warmups and nine trials targeting 300,000 inputs. Median milliseconds
at 1,024 / 16,384 items per workload were FIFO 1.5173 / 1.4485, LIFO
1.4637 / 1.4725, both ends 2.6181 / 2.7076, lookup 1.3186 / 1.2817,
growth 2.4386 / 2.3078, construction 0.5521 / 0.6861, toArray 0.0790 /
0.1156, interior 0.1192 / 0.0880 and bounded 1.6049 / 1.4641.
Temporary samples are in /tmp/ringdeque-011-baseline.jsonl. Repeat the
comparison against the tag alongside feature work to control for machine load.

### v0.2.0 implementation and local validation

Owner approved the scope. Runtime commit e09e2cc adds synchronous iterable
construction, call-time shallow snapshot iterators, replaceAt and rotate.
The constructor validates capacity first, retains the indexed array path,
reads a custom iterator getter once and closes the iterator on insertion
failure. Rotation moves the shorter side through spare slots in constant
extra space. The candidate manifest and lockfile are at 0.2.0. The owner
controls the release tag and publication.

The Linux x64 runtime suite passed 71/71 with zero skips on Node 22.24.0,
24.24.0 and 26.15.0. On Node 26.15.0 with npm 12.2.3, npm ci --ignore-scripts,
lint, format:check, test, test:types, verify:package, test:pack and
GITHUB_REF_NAME=v0.2.0 npm run check:release passed. The latter included
Chromium and a separate Denque 2.1.0 install. Strict NodeNext and bundler
fixtures exercise the new types. The installed CJS and ESM consumers and
browser bundle exercise all four features. The API and README examples run
from the installed artifact. Hosted 0.2.0 CI remains pending.

The local dist/ringdeque.tgz has 13 entries, 16,645 bytes, SHA-256
`53cfae5e919241fbeb26a53acf198a14b5a3bf992e0a7eb28470b21b37558796`.

#### Performance review

The same host and Node 26.15.0 ran npm run bench against the unchanged
v0.1.1 runtime extracted via git show. Seed 1739, eight warmups, nine
measured trials per case and 300,000 target items. Initial construction
and lookup timings varied. Moving the custom iterator adapter outside
the constructor keeps closures off the array path. Three subsequent
comparisons showed no case above 10% slowdown in all three runs.
For example, 1,024-item construction varied from 47% faster to 81% slower.
The following are medians of three trial medians in milliseconds. Raw
local results are /tmp/rd-compare-{4,5,6}.jsonl and /tmp/rd-features.jsonl.

| Workload | Size | 0.1.1 | 0.2.0 |
| --- | ---: | ---: | ---: |
| fifo | 1024 | 1.4188 | 1.4091 |
| lifo | 1024 | 1.5000 | 1.4744 |
| bothEnds | 1024 | 2.4900 | 2.5150 |
| lookup | 1024 | 1.2503 | 1.2290 |
| growth | 1024 | 2.2324 | 2.3494 |
| construction | 1024 | 0.5631 | 0.5262 |
| toArray | 1024 | 0.0693 | 0.0700 |
| interior | 1024 | 0.1290 | 0.1192 |
| bounded | 1024 | 1.5456 | 1.6518 |
| fifo | 16384 | 1.5127 | 1.4421 |
| lifo | 16384 | 1.4942 | 1.4906 |
| bothEnds | 16384 | 2.6907 | 2.7181 |
| lookup | 16384 | 1.2950 | 1.3231 |
| growth | 16384 | 2.4000 | 2.5173 |
| construction | 16384 | 0.7507 | 0.7472 |
| toArray | 16384 | 0.1982 | 0.1805 |
| interior | 16384 | 0.0979 | 0.0928 |
| bounded | 16384 | 1.4419 | 1.4464 |

The deterministic benchmark/features.cjs experiments used eight warmups,
nine trials, sequential inputs and ceil(1,000,000 / size) repetitions.
At 1,024 items, full snapshot traversal took 2.071 ms versus 17.701 ms
for the lazy generator prototype. Stopping after one item took 0.645 ms
versus 0.038 ms. Snapshots provide predictable mutation semantics at an
O(n) startup and memory cost. Use peek for single reads.

P1 allocation review used a prototype that reserved backing slots on the
baseline. At 1,024 items, a matching hint raised fill time from 4.651 to
8.124 ms. At 16,384 items, it reduced fill time from 6.031 to 4.142 ms,
while steady churn was similar (7.222 versus 7.157 ms). An eightfold
overestimate at 1,024 retained 16,384 slots versus 2,048. Defer the API
until bounds and representative workloads justify it. For #52 the API
guide demonstrates first-match removal by ID. SameValueZero deletion
could avoid snapshot copying, while predicate deletion requires a policy
for reentrant mutation. Both remain design questions.

### v0.3.0 local candidate

The owner approved the remaining four roadmap items. npm reported 0.2.0
and tag v0.2.0 resolved to 1cc6207. The baseline passed 71 tests. Commit
afe8449 adds the allocation hint, first-match deletion, Deno checks and
comparisons. ROADMAP.md links all 12 upstream issues and describes the
independent work. The owner controls publication.

- The hint ceiling of 1,048,575 bounds preallocation from a hint to 2^20
  slots including the spare. Retention clamps valid hints, and later shrink
  can reduce the allocation. Array input still has an indexed fast path.
- delete uses SameValueZero. deleteWhere requires synchronous boolean
  results and blocks same-deque mutators until the predicate exits. This
  prevents stale indices and releases the guard on exceptions. A diagnostic
  counter variant incremented on writes to estimate bookkeeping costs.
  In that run guarded FIFO and bounded insertion took 8–14% less time
  than the counter variant. Unlike counting changes, the guard rejects
  reentrant writes before they occur. Object mutations are still visible.
- npm run bench and comparisons against the extracted v0.2.0 runtime ran
  on Linux x64, Node 26.15.0, seed 1739, eight warmups and nine samples.
  Across three comparisons no end-operation case showed a repeated slowdown
  above 10%. The final 1,024-item interior sample was 42% slower, versus
  19% and 1% in earlier runs. Treat these short timings as noisy. Local
  logs are /tmp/rd03-compare-* and /tmp/rd03-final-baseline.jsonl.
- npm run bench:compare produced benchmark/results-0.3.0.jsonl. The
  matching hint reduced median fill from 0.933 to 0.627 ms and 0.846 to
  0.538 ms for the two sizes. The independent sequence check caught a
  js-sdsl 4.4.2 removal mismatch. benchmark/RESULTS.md records the exact
  exclusion, reproduction and heap measurement limits.

Runtime tests passed 76/76 on Linux Node 22.24.0, 24.24.0 and 26.15.0.
On Node 26 with npm 12.2.3, npm ci --ignore-scripts reported no audit
findings. Lint, formatting, strict types, publint, ATTW, packed consumers,
actionlint and the release rehearsal passed. The added README example
initially displaced a positional test, so checks now select by heading.
Deno 2.9.9 ran both the README example and the named/default import fixture
with type checking, manual node_modules and cached-only resolution. The
Deno npm launcher uses its locked platform binary. Chromium and coexistence
with Denque 2.1.0 passed. Hosted CI and the public 0.3.0 import remain
unverified. The tarball dist/ringdeque.tgz contains 13 files, 17,313 bytes,
SHA-256 0fcab97722cf8c0c6416ffb2f4ad08fd70225ab169acd761b1754736a8effaaa.
