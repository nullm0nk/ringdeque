'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const RingDeque = require('../src/ringdeque.cjs');
const { check } = require('./check-ring.cjs');

test('iterators snapshot wrapped contents independently at creation', () => {
  const item = {};
  const q = new RingDeque([0, item, undefined]);
  q.shift();
  q.push(item);
  const first = q.values();
  const second = q[Symbol.iterator]();
  q.replaceAt(0, null);
  assert.equal(first.next().value, item);
  q.clear();
  assert.deepEqual([...first], [undefined, item]);
  assert.deepEqual([...second], [item, undefined, item]);
  q.push(1);
  assert.equal(first.next().done, true);
  assert.deepEqual(Array.from(q), [1]);
  q.push(2);
  const pairs = [];
  for (const a of q) for (const b of q) pairs.push([a, b]);
  assert.deepEqual(pairs, [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ]);
  check(q, [1, 2]);
});

test('constructs from synchronous iterables and retains only the bounded suffix', () => {
  check(new RingDeque('a🐈b'), ['a', '🐈', 'b']);
  check(new RingDeque(new Uint8Array([1, 2])), [1, 2]);
  check(new RingDeque(new Set([1, 2, 1])), [1, 2]);
  check(new RingDeque(new RingDeque([undefined, 1])), [undefined, 1]);
  for (const input of [null, 0, {}, { length: 2 }])
    check(new RingDeque(input), []);
  let reads = 0;
  const source = {
    get [Symbol.iterator]() {
      reads++;
      return function* () {
        assert.equal(this, source);
        for (let i = 0; i < 10000; i++) yield i;
      };
    },
  };
  assert.throws(() => new RingDeque(source, { capacity: -1 }), RangeError);
  assert.equal(reads, 0);
  const q = new RingDeque(source, { capacity: 3 });
  assert.equal(reads, 1);
  check(q, [9997, 9998, 9999]);
  assert.ok(q._list.length <= 8);
});

test('iteration failures propagate and a failed insertion closes the source', () => {
  const failure = new Error('stopped');
  function* broken() {
    yield 1;
    throw failure;
  }
  assert.throws(() => new RingDeque(broken()), failure);
  assert.throws(() => new RingDeque({ [Symbol.iterator]: 1 }), TypeError);
  assert.throws(() => new RingDeque({ [Symbol.iterator]: () => 1 }), TypeError);
  let closed = false;
  function* source() {
    try {
      yield 1;
    } finally {
      closed = true;
    }
  }
  class Reject extends RingDeque {
    push() {
      throw failure;
    }
  }
  assert.throws(() => new Reject(source()), failure);
  assert.ok(closed);
});

test('replacement distinguishes omitted and explicit undefined in a full wrapped deque', () => {
  const item = {};
  const q = new RingDeque([0, item, item], { capacity: 3 });
  q.push(null);
  const list = q._list;
  for (const index of [-4, 3, 1.1, NaN, Infinity, 2 ** 32, '0', 0n, Symbol()]) {
    assert.equal(q.replaceAt(index, 5), undefined);
  }
  assert.equal(q.replaceAt(0), undefined);
  check(q, [item, item, null]);
  assert.equal(q.replaceAt(-3, undefined), item);
  assert.equal(q.replaceAt(-1, 5), null);
  assert.equal(q.replaceAt(1, NaN), item);
  check(q, [undefined, NaN, 5]);
  assert.equal(q._list, list);
});

test('rotation validates before mutation even for short deques', () => {
  for (const items of [[], [1], [1, 2, 3]]) {
    const q = new RingDeque(items);
    for (const bad of [1.5, NaN, Infinity, 2 ** 53, '1', null, 1n, Symbol()]) {
      assert.throws(() => q.rotate(bad), RangeError);
      check(q, items);
    }
    assert.equal(q.rotate(), undefined);
    check(q, items.length === 3 ? [3, 1, 2] : items);
  }
});

test('rotation and its inverse preserve identity and clear every vacated slot', () => {
  for (const size of [2, 3, 4, 7, 8, 15, 16, 31]) {
    const items = Array.from({ length: size }, () => ({}));
    items[1] = undefined;
    const q = new RingDeque(items, { capacity: size });
    const list = q._list;
    for (const steps of [
      0,
      1,
      -1,
      size,
      size - 1,
      1 - size,
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
    ]) {
      const split = -(steps % size);
      q.rotate(steps);
      check(q, items.slice(split).concat(items.slice(0, split)));
      q.rotate(-steps);
      check(q, items);
      assert.equal(q._list, list);
    }
  }
});
