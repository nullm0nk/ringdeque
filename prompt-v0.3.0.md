# RingDeque 0.3.0 scope

Owner approved the four remaining roadmap items. Baseline is v0.2.0 at
1cc6207 with 71 passing runtime tests. Preserve existing entry points,
capacity semantics, snapshot iteration and the single ring implementation.

- #42. Add initialCapacity for usable slots. Validate integers from zero
  through 1,048,575, clamp to bounded retention, reserve the spare slot
  and allocate directly. Clear preserves storage length. Normal growth
  and shrink can change it. Benchmark fills and ordinary end operations.
- #52. Add first-match delete(value) with SameValueZero and synchronous
  deleteWhere((value, index) => boolean). Return success as a boolean.
  Scan logical slots and reuse removeOne. Guard same-deque writes during
  predicate execution, propagate exceptions and release the guard. Compare
  guard overhead to the baseline and a mutation counter before finalizing.
- #39. Type-check and run a Deno npm consumer against the installed artifact
  locally and in CI, covering both imports, inference and behavior.
- #49. Compare steady FIFO/LIFO, sustained growth, indexed lookup, interior
  removal, traversal and allocation behavior across RingDeque, Denque,
  js-sdsl and arrays. Verify equivalent results, record versions, raw samples,
  medians and limitations, and keep competitor packages development-only.

Extend model, boundary and packed consumers. Run repository checks and
update documentation, issue mapping and context with observed results.
Keep publication and release tagging separate.
