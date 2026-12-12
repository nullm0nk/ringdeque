# RingDeque 0.2.0 feature proposal

Awaiting owner approval. Start from tag `v0.1.1` at `7d1ce28`. Read AGENTS.md,
ROADMAP.md and the baseline measurements in context.md. Preserve the single
CommonJS implementation, shared ESM identity, array fast path and retention
semantics. Implement in small tested commits after scope approval.

## Proposed core features

1. **Snapshot iteration (#57).** Add `values(): IterableIterator<T>` and
   `[Symbol.iterator](): IterableIterator<T>`. Return an iterator over a shallow
   front-to-back copy made at call time. Delegate the symbol method to values.
   Mutations before the first next call and during traversal cannot change the
   sequence. Preserve object identity and duplicates. Test exhaustion, nested
   loops, spread, Array.from and wrapped inputs. Document O(n) startup and
   storage and O(1) per item. Measure snapshot cost against a lazy prototype
   before finalizing. Lazy traversal would need a mutation policy.
2. **Iterable construction.** Accept `constructor(items?: readonly T[] | Iterable<T>, options?: RingDeque.Options)`.
   Preserve indexed array copying including sparse holes. Consume other finite
   synchronous iterables once with for-of and push, retaining only the newest
   items under capacity. Validate options before consumption. Preserve empty
   construction for omitted input and legacy non-iterables. Honor synchronous
   iterator protocol errors and closing on abrupt loop-body exit. Test sets,
   generators, Unicode strings, typed arrays, another deque, throwing iterators
   and bounded overflow. Update the existing negative Set fixture to a positive
   inference test and add an async-only negative fixture.
3. **Indexed replacement (#48).** Add `replaceAt(index: number, value: T): T | undefined`.
   Use the peekAt index domain and return the previous value. Invalid indices
   and missing second arguments return undefined without mutation. Explicit
   undefined is a value. Replace one live slot in O(1) with no size change.
   Check negative boundaries, wrapped positions, object identity and invalid
   numeric and nonnumeric arguments.
4. **Rotation (#53).** Add `rotate(steps?: number): void`. Default to one
   rightward step. Negative steps rotate left. Reject non-safe integers with
   RangeError before mutation, including on empty queues. For length below two
   or a zero remainder, return immediately. Reduce modulo length and move
   the shorter side, clearing vacated slots. Avoid traversing unused slots or
   triggering bounded eviction. Check both directions against an array model,
   including huge safe steps, wrapped and near-full rings and inverse rotations.

## Decisions for the other roadmap requests

- **Allocation hint (#42).** Benchmark growth, steady-state churn and retained
  allocation against v0.1.1 before exposing initialCapacity. A hint needs a
  safe allocation ceiling, spare-slot rounding and a policy for capacity,
  clear and shrink. Keep it pending until the measurements justify the cost
  and those bounds are approved.
- **Removal by value (#52).** Provide a usage example using iteration and
  removeOne. Evaluate first-match SameValueZero deletion and predicate removal
  separately. A predicate can mutate the deque and invalidate the selected
  index. Settle reentrancy and error behavior before adding a callback API.

## Acceptance

Extend strict packed NodeNext and bundler fixtures and the seeded array model.
Check return values, order, identity, peeks, mask, spare slot and unused slots
after mixed operations. Exercise all four features through installed CJS and
ESM consumers. Run the AGENTS.md validation suite, compare with the untouched
tag on the same runtime and investigate repeatable regressions above 10%.
Record raw samples and medians, update API docs, migration notes, README,
changelog, roadmap and context. Keep publication and version tagging separate.
