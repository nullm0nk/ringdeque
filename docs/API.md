# RingDeque API

> Modified from the Denque 2.1.0 API documentation for RingDeque. See [UPSTREAM.md](../UPSTREAM.md).

## Construction

`new RingDeque<T>(items?, options?)` accepts a readonly array or a finite synchronous iterable. Arrays use indexed copying even if they override iteration. Other iterables are consumed once in order, like repeated pushes. Strings yield Unicode code points. A capacity bounds retained entries, but construction still consumes the entire source. A source that never ends prevents construction from completing.

Capacity is validated before reading the source. Missing input, null and JavaScript values without a synchronous iterator create an empty deque. TypeScript accepts omitted or undefined input and synchronous sources. Invalid iterator methods throw TypeError. Iterator errors propagate, and a failed insertion closes the source according to for-of semantics.

Sparse array holes ordinarily read as `undefined`. TypeScript does not track holes, so use an element type including `undefined` if the input can be sparse. Objects remain the same objects, and duplicates and explicit `undefined` are retained.

`options.capacity` is the maximum number of retained items. Omission, zero, and `Infinity` allow unbounded growth up to the implementation limit. Finite positive capacities must be integers no greater than 1,073,741,823. Other values throw `RangeError`. Construction retains the last items when the input exceeds the capacity. A mutation that would require more than the implementation limit throws `RangeError`. Practical limits also depend on available memory.

### Reserving space

`initialCapacity` hints how many elements you expect to store initially. Use an integer from 0 through 1,048,575. Invalid hints throw `RangeError` before the input is read, even with a smaller retention limit. Zero or omission uses the usual allocation strategy. The ceiling bounds the requested reservation to 2²⁰ backing slots including the spare slot.

A positive retention limit caps the hint. The constructor takes the larger of the effective hint and the retained array input length, adds a spare slot and rounds up to a power of two with a minimum of four slots. For example, a hint of 1,024 reserves 2,048 slots. A hint can reduce growth during a fill, but overestimating can waste space. The deque can grow beyond the hint and shrink below it. Clearing preserves the current backing length.

## Ends and reads

| Operation                             | Result                                                                                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `push(item)`, `unshift(item)`         | Insert at the back or front and return the resulting length. On overflow, evict at the opposite end. With no argument, return the length without mutation. |
| `pop()`, `shift()`                    | Remove and return the back or front item, or return `undefined` if empty.                                                                                  |
| `peek()`, `peekFront()`, `peekBack()` | Read the front (the first two methods) or the back without removing it. Return `undefined` if empty.                                                       |
| `peekAt(index)`, `get(index)`         | Read the item at the given index, or return `undefined` if invalid.                                                                                        |
| `length`, `size()`, `isEmpty()`       | Readonly length, length as a method, and a boolean empty check.                                                                                            |
| `toArray()`                           | A shallow array copy in front-to-back order.                                                                                                               |
| `clear()`                             | Remove all items, release their references, and return `undefined`. The retention limit and backing length are retained.                                   |

Zero is the front, `-1` is the back, and `-length` is the front of a nonempty deque. Indices must be signed 32-bit integers. When elements can be `undefined`, check the length or index bounds before reading or removing to distinguish that value from absence. An explicitly passed `undefined` is an item. The deque inherits the standard object `toString()` method. Use `toArray()` for contents.

```js
const queue = new RingDeque([2, 3]);
queue.unshift(1); // 3
queue.toArray(); // [1, 2, 3]
queue.peek(); // 1
queue.get(-1); // 3
```

## Iteration, replacement and rotation

- `values()` and `[Symbol.iterator]()` each return a fresh forward iterator over a shallow snapshot. Creating it takes O(n) time and space. Each next step takes O(1). Removing a value from the deque leaves it available to existing snapshots. Mutations to shared objects remain visible. Spread, for-of and Array.from use this same behavior.
- `replaceAt(index, value)` overwrites one existing slot in O(1) and returns the previous item. It accepts the same indices as `peekAt`. Invalid indices and an omitted value return `undefined` without mutation. Passing `undefined` explicitly stores it. Length and capacity stay fixed.
- `rotate(steps = 1)` moves the back item to the front for each positive step and the front item to the back for each negative step. It returns `undefined`. Invalid steps throw RangeError before mutation, even on an empty deque. Use safe integers. Zero, full turns, and rotation of fewer than two items have no effect. For length n and normalized rightward distance k, rotation moves min(k, n − k) items with O(1) extra space and preserves the backing allocation.

## First-match deletion

Both methods scan from front to back, remove at most one element and return a boolean indicating success. They take O(n) time and O(1) extra space, excluding callback work.

- `delete(value)` uses SameValueZero equality. NaN matches NaN, both signed zeros match and objects match by identity. Calling it with no argument returns false in JavaScript. Pass `undefined` explicitly to remove an undefined item.
- `deleteWhere(predicate)` calls a synchronous function with the value and zero-based logical index. It stops at the first true result. A nonfunction or a result other than a boolean throws `TypeError`. A throwing predicate propagates its error before deletion.

Inside the predicate, reading the deque and mutating another deque are allowed. Calling any mutating method on this deque, including nested deletion, throws `TypeError` before the call can change its contents. This protection ends when the callback returns or throws. Changes to shared objects or other external state remain visible.

```js
const jobs = new RingDeque([{ id: 8 }, { id: 12 }, { id: 8 }], {
  initialCapacity: 16,
});
jobs.delete({ id: 8 }); // false, a different object
jobs.deleteWhere((job) => job.id === 8); // true
jobs.toArray(); // [{ id: 12 }, { id: 8 }]
```

## Interior edits

- `removeOne(index)` returns the removed element, or `undefined` for an invalid index or empty deque.
- `remove(index, count = 1)` returns the removed elements in order. A positive integer count or `Infinity` is clamped to the number of items remaining. Invalid indices, empty input, and zero or invalid counts return `undefined` without mutation.
- `splice(index, count = 1, ...items)` delegates to `remove` when there are no insertion items. When inserting, `index` may also equal `length` to append. Zero count inserts and returns `[]`. Positive counts replace up to the end and return the removed items. At `index === length` with a positive count, insertion still occurs and the method returns `undefined`. Invalid indices and invalid counts leave the deque unchanged and return `undefined`.
- For bounded splice overflow, insertion into an empty deque or before the midpoint of the original length evicts from the back. Otherwise, insertion at or after the midpoint evicts from the front. The return value reports only the explicitly removed items.

Indexed reads and length checks are O(1). End mutations are amortized O(1), with occasional resize costs. Copying, construction, and interior edits can be linear in the input and affected region. Clearing replaces the backing array and may incur allocation costs proportional to backing length.
