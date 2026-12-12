# Upstream provenance

RingDeque is independently maintained and derives from [Denque](https://github.com/invertase/denque). The source is Denque 2.1.0, tag `v2.1.0`, commit `539105bb57854e997dd469221cdc52a0ad80e0a2`, verified in the owner's clean reference checkout and an independent checkout of that tag.

The upstream manifest credits Invertase (<oss@invertase.io>, <http://github.com/invertase/>) and contributor Mike Diarmid (Salakar, <mike@invertase.io>). The upstream Apache-2.0 LICENSE identifies Invertase Limited and is included verbatim. The reference checkout has no upstream NOTICE or separate license file. RingDeque includes a new NOTICE for attribution. The historical changelog is preserved as `UPSTREAM-CHANGELOG.md` in the source repository.

| Inherited material     | RingDeque location and changes                                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.js`             | `src/ringdeque.cjs`. Renamed constructor, retained ring architecture, corrected removal, splice, reference cleanup, size guards, and bounded construction.                                                                                        |
| `index.d.ts`           | `src/ringdeque.d.cts`. Corrected generics, readonly state, options and method types. Added the separate ESM declaration facade.                                                                                                                   |
| `package.json`         | Rebranded manifest with a valid JSON modification notice, conditional exports, and local scripts. New lockfile generated from the independent toolchain.                                                                                          |
| Runtime and type tests | `test/inherited.cjs` and `test/consumers/inherited.cts`. Ported harness and imports. Retained all 52 runtime tests in order across the same 14 suites and every type consumer example. The Mocha timeout is represented with a Node test timeout. |
| README and API docs    | Reworked public usage and API reference with modification notices.                                                                                                                                                                                |
| Changelog and workflow | Archived upstream changelog with a historical heading. Replaced legacy workflow with independent validation.                                                                                                                                      |

Legacy hosting metadata, benchmark harnesses, publish/coverage destinations, and outdated dependencies are excluded from the derivative. Original upstream source and metadata remain available at the recorded commit.
