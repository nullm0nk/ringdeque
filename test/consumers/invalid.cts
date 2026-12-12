import RingDeque = require('ringdeque');

const q = new RingDeque([1, 2, 3]);
const empty = new RingDeque();
const maybe = q.remove(1);

// @ts-expect-error length is readonly
q.length = 1;
// @ts-expect-error item type inferred as number
q.push('bad');
// @ts-expect-error explicit undefined is an item and number excludes it
q.unshift(undefined);
// @ts-expect-error missing or invalid index can return undefined
const removed: number[] = maybe;
// @ts-expect-error an untyped empty deque exposes unknown
const value: number = empty.pop();
// @ts-expect-error peeking may return undefined even on a typed deque
const first: number = q.peek();
// @ts-expect-error capacity is numeric
new RingDeque(undefined, { capacity: '2' });
// @ts-expect-error allocation hints are numeric
new RingDeque(undefined, { initialCapacity: '4' });
declare const asyncItems: AsyncIterable<number>;
// @ts-expect-error asynchronous iterables require asynchronous consumption
new RingDeque(asyncItems);
// @ts-expect-error a replacement value is required
q.replaceAt(0);
// @ts-expect-error replacement must match the element type
q.replaceAt(0, undefined);
// @ts-expect-error steps must be numeric
q.rotate('1');
// @ts-expect-error index is required
q.splice();
// @ts-expect-error inserted items must match the element type
q.splice(0, 0, null);
export { removed, value, first };

// @ts-expect-error missing value
q.delete();
// @ts-expect-error incorrect element type
q.delete('3');
// @ts-expect-error asynchronous predicate
q.deleteWhere(async () => true);
