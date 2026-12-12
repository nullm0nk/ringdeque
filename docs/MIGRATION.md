# Migrating to RingDeque 0.3.0

## From RingDeque 0.2.x

Existing calls can keep their current options. Code that forwards arbitrary properties should check `initialCapacity` because the constructor now validates that option. Use it to reserve space and `capacity` to limit retention. Replace a manual search followed by `removeOne` with `delete(value)` for equality or `deleteWhere(predicate)` for a synchronous boolean test. Keep mutations to the same deque outside the callback.

## From RingDeque 0.1.x

The constructor now consumes synchronous iterables, including strings, sets, typed arrays and other deques. JavaScript callers that passed such inputs expecting an empty deque should omit the first argument or pass `undefined`. Arrays keep their indexed copy behavior. A source iterator can execute code and throw during construction.

Deque instances now support iteration. Spread and Array.from take shallow snapshots, so later changes to the deque leave existing iterators intact. See the [API reference](API.md) for `replaceAt` and `rotate`.

## From Denque 2.1.0

Install `ringdeque` and change `require('denque')` to `require('ringdeque')`. For ESM, use either `import RingDeque from 'ringdeque'` or `import { RingDeque } from 'ringdeque'`. Both resolve to the same constructor as CommonJS. The documented root export is the only package import path. Replace any deep imports.

Node.js 22 is the minimum runtime line. Use the bundled declarations. CommonJS uses `RingDeque.Options` and ESM also exposes the type-only alias `RingDequeOptions`. The `length` property is readonly. Read and deletion results may be `undefined`. With no input and no explicit type argument, the element type is `unknown`. Sparse inputs may yield `undefined` even when TypeScript infers a narrower type.

## Behavior changes

| Input or operation                                       | RingDeque 0.1.0                                                                                                                                                      |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Negative `removeOne`, wrapped bulk edits                 | Normalize the logical index before moving entries and clear every vacated slot.                                                                                      |
| Bounded construction                                     | Retain the newest suffix, matching repeated `push`.                                                                                                                  |
| Bounded splice                                           | Evict only after forming the logical edit, from the end opposite the insertion side. Midpoint insertions evict from the front. Empty insertions evict from the back. |
| Missing count or explicit `undefined`                    | Remove one, including when inserting in `splice`. With no insertion and no item at the index, return `undefined`.                                                    |
| Very large count or `Infinity`                           | Clamp to the number of remaining entries before moving or clearing slots.                                                                                            |
| Fractional, negative, coercible non-number, or NaN count | Return `undefined` without mutation. Zero still inserts in splice when items are supplied.                                                                           |
| Out-of-range or nonnumeric index                         | Return `undefined` without mutation, including symbols and bigints.                                                                                                  |
| Invalid capacity                                         | Throw `RangeError`. Omitted capacity, zero, and positive infinity still select unbounded retention.                                                                  |
| Positive-count splice at the end with insertion          | Append the items safely and return `undefined`.                                                                                                                      |

See the [API reference](API.md) for the full contract.
