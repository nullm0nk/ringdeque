'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const RingDeque = require('../src/ringdeque.cjs');
const { check } = require('./check-ring.cjs');

test('initialCapacity reserves usable space, clamps to retention and permits growth', () => {
  for (const [hint, slots] of [
    [0, 4],
    [3, 4],
    [4, 8],
    [7, 8],
    [8, 16],
    [1048575, 1048576],
  ]) {
    const q = new RingDeque(undefined, { initialCapacity: hint });
    assert.equal(q._list.length, slots);
    assert.equal(q._capacityMask, slots - 1);
    assert.equal(q.size(), 0);
  }
  const q = new RingDeque([1, 2], { initialCapacity: 7 });
  const list = q._list;
  for (let i = 3; i <= 7; i++) q.unshift(i);
  assert.equal(q._list, list);
  q.push(8);
  check(q, [7, 6, 5, 4, 3, 1, 2, 8]);
  q.clear();
  assert.equal(q._list.length, 16);
  check(q, []);
  check(new RingDeque([1, 2, 3, 4], { initialCapacity: 1 }), [1, 2, 3, 4]);
  for (const items of [[1, 2, 3, 4], new Set([1, 2, 3, 4])]) {
    const bounded = new RingDeque(items, { initialCapacity: 100, capacity: 2 });
    assert.equal(bounded._list.length, 4);
    check(bounded, [3, 4]);
    bounded.unshift(5);
    check(bounded, [5, 3]);
  }
  const large = new RingDeque(
    Array.from({ length: 12000 }, (_, i) => i),
    { initialCapacity: 65535 },
  );
  large.pop();
  assert.equal(large._list.length, 32768);
  check(
    large,
    Array.from({ length: 11999 }, (_, i) => i),
  );
});

test('invalid allocation hints throw before consuming input', () => {
  const source = {
    get [Symbol.iterator]() {
      assert.fail('source read');
    },
  };
  for (const hint of [
    null,
    -1,
    0.1,
    '4',
    Infinity,
    NaN,
    1n,
    Symbol(),
    1048576,
    2 ** 32,
  ]) {
    assert.throws(
      () => new RingDeque(source, { capacity: 1, initialCapacity: hint }),
      RangeError,
    );
  }
});

test('delete uses SameValueZero and removes only the first matching identity', () => {
  const a = {},
    b = {};
  const items = [undefined, NaN, -0, a, b, a, NaN];
  const q = new RingDeque(items);
  assert.equal(q.delete(), false);
  assert.equal(q.delete({}), false);
  check(q, items);
  for (const value of [NaN, 0, a, undefined]) {
    assert.equal(q.delete(value), true);
    items.splice(
      items.findIndex((item) => item === value || Object.is(item, value)),
      1,
    );
    check(q, items);
  }
  assert.equal(q.delete(undefined), false);
  check(q, [b, a, NaN]);
});

test('deleteWhere visits logical indices, stops at first match and releases wrapped slots', () => {
  const items = Array.from({ length: 7 }, (_, id) => ({ id }));
  const q = new RingDeque(items, { capacity: 7 });
  q.rotate(2);
  const visited = [];
  assert.equal(
    q.deleteWhere((value, index) => {
      visited.push(index);
      assert.equal(q.get(index), value);
      return value.id === 0;
    }),
    true,
  );
  assert.deepEqual(visited, [0, 1, 2]);
  check(q, [items[5], items[6], ...items.slice(1, 5)]);
  assert.equal(
    q.deleteWhere(() => false),
    false,
  );
  q.clear();
  assert.equal(
    q.deleteWhere(() => assert.fail()),
    false,
  );
  assert.throws(() => q.deleteWhere(null), TypeError);
});

test('predicate failures and reentrant writes leave contents intact and unlock subsequent writes', () => {
  const q = new RingDeque([1, 2, 3]);
  const other = new RingDeque();
  for (const method of [
    'push',
    'unshift',
    'pop',
    'shift',
    'splice',
    'remove',
    'removeOne',
    'clear',
    'rotate',
    'replaceAt',
    'delete',
    'deleteWhere',
  ]) {
    assert.throws(
      () =>
        q.deleteWhere(() => {
          q[method](1, 1);
          return true;
        }),
      /Cannot mutate/,
    );
    check(q, [1, 2, 3]);
  }
  const error = new Error('interrupted');
  assert.throws(
    () =>
      q.deleteWhere(() => {
        throw error;
      }),
    error,
  );
  for (const result of [1, undefined, Promise.resolve(false)]) {
    assert.throws(() => q.deleteWhere(() => result), TypeError);
  }
  check(q, [1, 2, 3]);
  assert.equal(
    q.deleteWhere((value) => {
      other.push(value);
      return value === 2;
    }),
    true,
  );
  q.push(4);
  check(q, [1, 3, 4]);
  check(other, [1, 2]);
});
