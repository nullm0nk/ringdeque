# RingDeque roadmap

Status: local v0.1.0 candidate and proposed v0.2.0 release plan, 2026-12-12. Update statuses from verified implementation
and release evidence. This is an independent project's plan, not an announcement
or promise from Denque's maintainers.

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

The foundation is implemented and validated locally. Publication and final name
review are pending.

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

This is the next planned feature release, to be implemented after the foundation
is complete and a short design review. The APIs below are proposals, not yet
available in the package. Preserve existing v0.1 behavior for valid inputs.

| Request | Planned deliverable | Priority | Status |
| --- | --- | --- | --- |
| [#57](https://github.com/invertase/denque/issues/57) | Non-destructive iteration, `values()` and `[Symbol.iterator]()` | P0 | Planned |
| [#48](https://github.com/invertase/denque/issues/48) | `replaceAt(index, value)` | P0 | Planned |
| Independent addition accompanying #57 | Construct from finite synchronous iterables | P0 | Planned |
| [#53](https://github.com/invertase/denque/issues/53) | Python-style `rotate(steps = 1)` | P0 | Planned |
| [#42](https://github.com/invertase/denque/issues/42) | Opt-in `initialCapacity` separate from retention `capacity` | P1 | Planned, benchmark gate |
| [#52](https://github.com/invertase/denque/issues/52) | Removal by value or predicate, with explicit equality semantics | P1 | Design review, target v0.2.0 |

### Proposed behavior and acceptance tests

1. **Iteration (#57).** Yield logical front-to-back values, including duplicate
   and `undefined` items. Support `for...of`, spread and `Array.from`. Preferred
   initial design: `values()` captures a shallow snapshot at call time and
   returns the snapshot's iterator; `[Symbol.iterator]` delegates to it. This
   gives deterministic results even if the deque is subsequently mutated, with
   O(n) time and memory at iterator creation and O(1) per next step. Compare a
   lazy alternative during design review; do not silently switch semantics or
   add hot-path mutation bookkeeping without measurement. Test wraparound,
   empty queues, nested iterators, mutation after creation and exhaustion.
2. **Iterable construction.** Extend the first constructor argument from arrays
   to finite synchronous `Iterable<T>`; preserve the optimized array path and
   existing capacity semantics. Test sets, generators, typed arrays, strings
   (Unicode code points), empty iterables and iterator errors. Define invalid
   argument behavior and iterator closing before implementing. Do not consume
   async iterables; no runtime dependency. Avoid retaining the entire input
   for a bounded queue if streaming can preserve behavior.
3. **Replace at index (#48).** Proposed signature
   `replaceAt(index: number, value: T): T | undefined`. Match the existing
   `peekAt` valid index domain (including negative indices). Return the previous
   value; invalid/out-of-range index leaves the queue unchanged and returns
   `undefined`. Require an explicit second argument (explicit undefined is a
   valid value for a compatible T). Do not insert, resize, shift or alter length.
   O(1) direct slot replacement. Test negative boundaries, wraparound, empty,
   duplicate objects, undefined, non-integer/NaN/Infinity and full bounded deque.
4. **Rotation (#53).** Proposed `rotate(steps = 1): void`. Positive integer
   steps move elements from back to front, negative steps front to back; reduce
   modulo length, use the shorter direction, and preserve length and identity.
   Validate safe integer steps before mutation; invalid steps throw a documented
   RangeError. Zero, empty and singleton are no-ops for valid steps. Do not merely
   shift head/tail across unoccupied slots. Use ring-aware moves and test against
   an array model across wraparound, both signs, large steps and retention bounds.
   Target O(min(k, n-k)) work for normalized k, subject to implementation review;
   document actual resize/space cost, not blanket O(1).
5. **Initial allocation (#42).** Proposed options member `initialCapacity` is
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
6. **Removal by value/predicate (#52).** This issue asks for usage guidance,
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

Illustrative future usage (not a v0.1.0 example):

```ts
import { RingDeque } from 'ringdeque';

const queue = new RingDeque(new Set([10, 20, 30]));
queue.replaceAt(1, 25); // proposed: returns 20
queue.rotate(1);       // [30, 10, 25]
console.log([...queue]);
```

### Before starting v0.2.0

- Freeze the verified v0.1.0 baseline and capture runtime/API/benchmark evidence.
- Review each issue and the actual implementation; determine if already covered.
- Write `prompt-v0.2.0.md` with approved names, exact signatures, mutation and
  capacity semantics, acceptance tests, non-goals and independent release checks.
- Review trade-offs briefly with the owner; P0 work is the next feature release
  target, P1 work can be deferred only with an explicit technical reason.
- Implement and test in small milestones, keep the public roadmap and changelog
  truthful, and update README/API docs only when features exist. No automatic
  publication. Do not claim upstream issues are closed by our independent work.

## Additional investigation and later work

| Request | Follow-up |
| --- | --- |
| [#39](https://github.com/invertase/denque/issues/39) | Try Deno's npm interop against the actual tarball; support only if reproducibly verified. No separate Deno registry or publishing target without review. |
| [#49](https://github.com/invertase/denque/issues/49) | Optional dev-only comparison with js-sdsl using equivalent workloads, not unqualified fastest claims. |

Patch releases (0.1.x, 0.2.x) are for verified fixes, documentation and compatible
maintenance. Consider v1.0.0 only after API and package-format stability are
established. Async queues, concurrency, native code, service integration,
additional collections and heavy dependencies are outside this roadmap.
