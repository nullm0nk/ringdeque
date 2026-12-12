# AGENTS.md — RingDeque

## Project contract

RingDeque is an independently maintained Apache-2.0 derivative of
`invertase/denque`. Build a small, dependable, fast JavaScript double-ended queue
for a solo maintainer. The provisional npm name and repository slug are
`ringdeque`; the public constructor is `RingDeque<T>`. Keep zero runtime
dependencies and one canonical circular-buffer implementation. Target Node.js
22, 24 and 26 LTS for the initial release; do not claim untested compatibility.

- `prompt.md` defines the initial local implementation of v0.1.0. Execute it
  only when explicitly requested. It is not standing permission to repeat it.
- `context.md` records provenance, decisions, research, status and handoff.
  Reconcile it with actual repository evidence and the owner's latest direction.
  Update it after material work, without duplicating this entire file.
- `ROADMAP.md` is the public-facing release plan and upstream request backlog.
  v0.2.0 shipped separately. The approved v0.3.0 scope is in prompt-v0.3.0.md.
  Before beginning a later release, create a focused task specification based on
  the roadmap and actual baseline; obtain owner approval for its scope.
- Inspect the real tree, configuration and source revision before trusting any
  assumed paths or commands. Prefer small, reviewable changes over rewrites.

## Non-negotiable runtime invariants

- Preserve logical front-to-back order, duplicate values, element identity,
  explicit `undefined`, empty-queue behavior, return types and documented
  positive/negative index semantics. Preserve intentional aliases and capacity
  behavior unless an explicitly specified change or confirmed bug requires it.
- The internal ring length is a power of two; the mask is ring length minus
  one; head and tail are valid physical indices at stable operation boundaries.
  Empty and full states must not be confused. Preserve a spare slot after growth
  and verify correct wraparound, resize and shrink behavior. Never change just
  the allocation length without updating the related invariants.
- The existing `capacity` option is a logical retention bound, not the number
  of allocated slots. Do not silently repurpose it to mean initial allocation.
  Reproduce edge cases with a reference model, including bounded construction,
  overflow at both ends, and bulk mutation; document any corrected behavior.
- Removed entries must not remain reachable through unused backing slots.
  Confirm suspected bugs with deterministic tests before fixing. Do not infer
  memory leaks from RSS or nondeterministic garbage collection alone.
- Keep index access constant-time for valid indices; end operations amortized
  constant-time with occasional resizing. Interior mutations and array copies
  can be linear. Do not advertise universal worst-case O(1) or unsupported
  performance superiority. Benchmark hot-path changes against an unchanged
  baseline on the same machine/runtime; never invent numbers.
- Accept ordinary JavaScript values, not just numbers. Do not use truthiness
  or `undefined` as a test for occupied slots. No async queues, locks, workers,
  native code, persistence, telemetry or network behavior without approval.
- Keep the runtime platform-neutral, with no Node-specific built-ins in the
  core and no runtime or peer dependencies. Dev dependencies must be justified.
  Do not replace the algorithm with a new data structure or an unverified TS port.
- ESM and CommonJS entry points must use the same constructor object and state
  in the same installation. No duplicate implementations or fragile reliance
  on synthetic named exports. Type declarations must reflect actual runtime
  behavior; do not hide type mismatches with `any`, blanket ignores or casts.
- Keep the independent operational namespace. No `denque` import shim, claim of
  official succession, package takeover or suggestion of upstream endorsement.
  Standard deque terminology and conventional method names are not old branding.

## Licensing and provenance — release blockers

Keep Apache-2.0 and its full license text. Audit the exact checkout and its
shipped files for other licenses, headers, copyright and attribution notices.
Apache-2.0 sections 4 and 6 govern redistribution and upstream marks.

- Maintain `UPSTREAM.md` with original URL, exact SHA (or explicitly unknown),
  original source version, original credit, independence and modifications.
  Never guess a SHA from a version, tag, or current upstream HEAD.
- Preserve all applicable upstream notices, including original copyright,
  patent, trademark and attribution text and any relevant NOTICE contents.
  Do not invent copyrights, contributor identities or an upstream NOTICE.
- Every modified inherited file must carry a prominent modification notice
  using valid syntax. Renaming a file does not erase its provenance. For strict
  formats such as JSON, plan compliant handling before editing: for example a
  schema-valid textual field that is visibly part of the file, or a clearly
  marked legitimate replacement generated from new inputs where appropriate.
  Never add invalid comments, corrupt package/lock schemas or assume a central
  log alone satisfies section 4(b). Document unresolved cases and block release.
- Retain the upstream license unchanged when it is complete. Preserve additional
  legal text separately if necessary. Include LICENSE, NOTICE, UPSTREAM.md and
  other applicable legal files in the actual npm tarball, not just the checkout.
- Keep historical upstream author and contributor credit factual and separate
  from current support and maintainer identity. Never imply that the owner
  authored inherited code or that Invertase maintains RingDeque. Do not invent
  owner names, emails, URLs, sponsors, dates, badges or affiliations.
- Old identifiers are appropriate in notices, provenance, archived history,
  migration, attributed issue links and explicitly labeled baseline comparisons.
  Do not erase attribution to make a branding grep pass. Review every match.
- Implement issue-inspired features from independently written specifications;
  do not copy code from issues, gists, PRs or competitors without checking the
  specific contribution's licensing, provenance and attribution obligations.
- Confirm npm name/brand clearance before release. A registry 404 is not a
  trademark clearance or name reservation. Exact-name collision or unresolved
  confusion risk requires owner review; never silently publish under a new name.

## Development and validation

Work locally from the repository root. Inspect npm scripts, configs, workflows,
lockfiles and dependencies before execution. Use an isolated baseline checkout
and temporary consumers outside the project. Never run inherited publishing,
coverage upload, install hooks or deployment scripts without reviewing them.
Use `npm ci --ignore-scripts` for initial installs where practical; explicitly
review and run any indispensable local dependency build step. Do not weaken
assertions, remove tests, or blanket-skip failures to obtain green checks.

After the initial modernization, maintain these reproducible scripts (adapt
names only if documentation, CI and this file are updated together):

```sh
npm ci --ignore-scripts
npm run lint
npm run format:check
npm test
npm run test:types
npm run verify:package
npm run test:pack
npm run test:deno
npm run bench
npm run bench:compare
```

Use `node:test` and `node:assert/strict` (or an equally small justified existing
runner), bounded seeded fast-check model tests, strict TypeScript consumer
fixtures, ESLint and Prettier. Use a fresh packed artifact for module/typing
checks: `npm pack --ignore-scripts`, publint and Are the Types Wrong? via locked
local dev tools. Test installed CJS, ESM, mixed import identity, type resolution,
representative browser bundles where claimed, and coexistence with upstream.
Benchmarks are separate from normal tests; report versions, workloads, seeds,
warmup, trials and raw/summary results. Investigate repeatable regressions, not
flaky timing assertions. Do not claim CI has passed from writing YAML alone.

For substantial changes: inspect, plan, establish baseline, implement in small
milestones, verify, review and update context. For small changes: use focused
checks with proportionate scope. Treat roadmap changes as public commitments
about intent, not evidence of shipped behavior. Update status only with evidence.

## External actions and review

Local editing, tests, builds and package creation are allowed when the task
explicitly authorizes them. Read-only registry and advisory lookups are allowed.
Always commit after making changes. Review and stage only files in scope, then
verify the commit and working tree. The owner’s standing instruction authorizes
local commits, including when the original v0.1.0 brief says to leave changes
uncommitted. Do not delete or recreate `.git`, tag, push, create remotes, open issues,
contact upstream users, change registry settings, reserve names, use credentials,
deploy or publish without separate explicit owner authorization. Do not execute
inherited release jobs. Do not overwrite unrelated user changes.

Review package metadata, exports/types agreement, source/notice preservation,
ring invariants, removed-reference retention, packaging allowlist, security and
performance before completion. Report actual results, limitations and blockers.
A local tarball is not a published release or proof of all platform support.
