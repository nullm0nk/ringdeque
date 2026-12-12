# RingDeque roadmap

RingDeque v0.1.0 is available on [npm](https://www.npmjs.com/package/ringdeque/v/0.1.0).
The v0.2.0 features below are implemented locally and await publication.

## Why RingDeque?

RingDeque aims to retain Denque's compact circular-buffer deque implementation
while providing modern packaging, accurate types, documented behavior and a
maintained path for useful additional operations. The original
[Denque repository](https://github.com/invertase/denque) was archived on
March 24, 2026; its [open issue list](https://github.com/invertase/denque/issues)
contains concrete requests that inform this roadmap. We respect the original
contributors and retain Apache-2.0 attribution. We are not the official
successor and are not taking over the original npm package.

## v0.1.0 — independent, modern, verified foundation

Published on December 12, 2026.

- [x] Independent package, exported constructor, repository identity, attribution,
  migration guide and fresh release history.
- [x] Explicit ESM and CommonJS entry points sharing a single implementation;
  current import examples ([#54](https://github.com/invertase/denque/issues/54)).
- [x] Correct generic type declarations, including readonly `length`, accurate
  optional arguments and possible empty results
  ([#40](https://github.com/invertase/denque/issues/40)).
- [x] Complete API reference and verified examples, including `get`, `peek`,
  `size`, `length` and `unshift`
  ([#38](https://github.com/invertase/denque/issues/38),
  [#56](https://github.com/invertase/denque/issues/56)).
- [x] Reproduce and address confirmed correctness/reference-retention defects,
  including review of [#44](https://github.com/invertase/denque/issues/44).
  Some historical concerns may already be fixed on the archived branch.
- [x] Local Linux checks on Node.js 22, 24, and 26, zero runtime dependencies, model-based tests,
  comparable benchmarks, inspected npm tarball and clean consumer installs.

## v0.2.0 — community-requested deque operations

The four core operations are implemented against the published v0.1.1 baseline.
See the [API reference](docs/API.md) for behavior and examples.

| Request | Planned deliverable | Priority | Status |
| --- | --- | --- | --- |
| [#57](https://github.com/invertase/denque/issues/57) | Non-destructive iteration, `values()` and `[Symbol.iterator]()` | P0 | Implemented |
| [#48](https://github.com/invertase/denque/issues/48) | `replaceAt(index, value)` | P0 | Implemented |
| Independent addition accompanying #57 | Construct from finite synchronous iterables | P0 | Implemented |
| [#53](https://github.com/invertase/denque/issues/53) | Python-style `rotate(steps = 1)` | P0 | Implemented |
| [#42](https://github.com/invertase/denque/issues/42) | Opt-in `initialCapacity` separate from retention `capacity` | P1 | Planned, benchmark gate |
| [#52](https://github.com/invertase/denque/issues/52) | Removal by value or predicate, with explicit equality semantics | P1 | Usage example available, API under review |

### Remaining design decisions

The allocation prototype helped some large fills but slowed smaller fills.
An oversized hint also retained more slots under steady churn. A safe ceiling
and evidence across workloads are still needed. For removal by ID, the
[example](docs/API.md#remove-the-first-matching-object) stops after the first
match. A dedicated equality method would avoid the snapshot allocation.
A predicate API also needs a policy for mutations during the search.

1. **Initial allocation (#42).** Proposed options member `initialCapacity` is
   a hint for usable element slots, not a logical maximum. Validate finite safe
   integer range, define zero/default, reserve a spare slot and round internal
   length to a safe power of two. Set a documented guard on oversize/overflow
   before allocation. Define interactions with initial iterable size, logical
   `capacity`, shrinking, clearing and array fast path. Compare growth-heavy
   and steady-state workloads, allocation/retention and small-queue overhead.
   The upstream branch already contains array-construction optimizations; do not
   reimplement them blindly. Retain default behavior if a hint is absent. Ship
   only after evidence demonstrates value and acceptable overhead; otherwise
   record the blocker and keep the request planned.
2. **Removal by value/predicate (#52).** This issue asks for usage guidance,
   rather than prescribing a specific API. Proposed `delete(value: T): boolean`
   removes the first SameValueZero match (NaN matches NaN; objects by identity);
   proposed `deleteWhere(predicate: (value: T, index: number) => boolean): boolean`
   removes the first match in front-to-back order. Decide whether both are needed
   or an example suffices; predicate callbacks may mutate the deque, so specify
   and test a supported reentrancy policy or defer the callback API. No auxiliary
   index or deep equality. Test absent values, duplicates, identity, NaN, undefined,
   wrapped buffers and bounded queues; no removal on a throwing non-mutating
   predicate. Expected linear search/move cost. The design review must resolve
   return names, errors and reentrancy before implementation.

## Additional investigation and later work

| Request | Follow-up |
| --- | --- |
| [#39](https://github.com/invertase/denque/issues/39) | Try Deno's npm interop against the actual tarball; support only if reproducibly verified. No separate Deno registry or publishing target without review. |
| [#49](https://github.com/invertase/denque/issues/49) | Optional dev-only comparison with js-sdsl using equivalent workloads, not unqualified fastest claims. |

Patch releases (0.1.x, 0.2.x) are for verified fixes, documentation and compatible
maintenance. Consider v1.0.0 only after API and package-format stability are
established. Async queues, concurrency, native code, service integration,
additional collections and heavy dependencies are outside this roadmap.
