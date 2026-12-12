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
