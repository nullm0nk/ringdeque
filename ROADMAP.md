# RingDeque roadmap

[RingDeque 0.2.0](https://www.npmjs.com/package/ringdeque/v/0.2.0) is published.
Version 0.3.0 is implemented locally and awaits release.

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

| Request | Delivered in 0.2.0 |
| --- | --- |
| [#57](https://github.com/invertase/denque/issues/57) | Snapshot iteration with `values()`, for-of and spread. Also accepts synchronous iterable inputs. |
| [#48](https://github.com/invertase/denque/issues/48) | Constant-time `replaceAt(index, value)`. |
| [#53](https://github.com/invertase/denque/issues/53) | Signed rotation using the shorter direction. |

## v0.3.0 — allocation, deletion and compatibility

| Request | Local implementation and evidence |
| --- | --- |
| [#42](https://github.com/invertase/denque/issues/42) | [Initial allocation](docs/API.md#reserving-space) with separate retention limits and measured fill behavior. |
| [#52](https://github.com/invertase/denque/issues/52) | [First-match deletion](docs/API.md#first-match-deletion) by value or predicate, including an object ID example. |
| [#39](https://github.com/invertase/denque/issues/39) | [Deno npm import](README.md#deno) verified locally with Deno 2.9.9 on Linux, including type inference. |
| [#49](https://github.com/invertase/denque/issues/49) | [Comparative benchmarks](https://github.com/nullm0nk/ringdeque/blob/main/benchmark/RESULTS.md) include js-sdsl, sustained insertion and random access. The report flags an interior deletion mismatch. |

These entries describe RingDeque's response to the original requests. Issue status on the archived Denque repository is independent.

## Later work

Patch releases (0.1.x, 0.2.x, 0.3.x) are for verified fixes, documentation and compatible
maintenance. Consider v1.0.0 only after API and package-format stability are
established. Async queues, concurrency, native code, service integration,
additional collections and heavy dependencies are outside this roadmap.
