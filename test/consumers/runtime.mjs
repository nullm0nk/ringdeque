import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import Default, { RingDeque } from 'ringdeque';

const require = createRequire(import.meta.url);
const Cjs = require('ringdeque');
assert.equal(Cjs, RingDeque);
assert.equal(Default, RingDeque);
assert.equal(Cjs.prototype, RingDeque.prototype);
assert.equal(RingDeque.name, 'RingDeque');
assert.ok(new Default() instanceof Cjs);
assert.ok(new Cjs() instanceof Default);
assert.deepEqual(Object.keys(await import('ringdeque')), [
  'RingDeque',
  'default',
]);
const queue = new RingDeque([2, 3], { capacity: 3 });
assert.equal(queue.unshift(1), 3);
assert.equal(queue.peek(), 1);
assert.equal(queue.push(4), 3);
assert.equal(queue.get(-1), 4);
assert.deepEqual(queue.toArray(), [2, 3, 4]);

const numbers = new RingDeque(new Set([1, 2, 3, 4]));
const snapshot = numbers.values();
numbers.rotate(1);
assert.equal(numbers.replaceAt(-1, 99), 3);
assert.deepEqual([...numbers], [4, 1, 2, 99]);
assert.deepEqual(Array.from(snapshot), [1, 2, 3, 4]);

const jobs = new RingDeque([NaN, 1, 2], { initialCapacity: 4 });
assert.equal(jobs.delete(NaN), true);
assert.equal(
  jobs.deleteWhere((item, index) => item === 2 && index === 1),
  true,
);
assert.deepEqual([...jobs], [1]);
