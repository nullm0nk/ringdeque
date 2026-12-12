'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const RingDeque = require('ringdeque');

assert.equal(
  require.resolve('ringdeque'),
  path.join(__dirname, 'node_modules', 'ringdeque', 'src', 'ringdeque.cjs'),
);
assert.throws(() => require.resolve('denque'), { code: 'MODULE_NOT_FOUND' });
assert.throws(() => require('ringdeque/src/ringdeque.cjs'), {
  code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
});
assert.equal(RingDeque.RingDeque, undefined);

const queue = new RingDeque([1, 2, 3]);
assert.equal(queue.shift(), 1);
const stack = new RingDeque();
stack.push('first');
stack.push('last');
assert.equal(stack.pop(), 'last');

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
