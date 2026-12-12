'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const RingDeque = require(
  process.env.RINGDEQUE_BASELINE || '../src/ringdeque.cjs',
);

const { check } = require('./check-ring.cjs');

const objects = (n) => Array.from({ length: n }, (_, i) => ({ i }));

test('negative removeOne removes the intended slot', () => {
  const items = objects(6);
  const q = new RingDeque(items);
  const [removed] = items.splice(-2, 1);
  assert.equal(q.removeOne(-2), removed);
  check(q, items);
});

test('bulk deletion releases all vacated slots at both ends', () => {
  for (const index of [0, 4]) {
    const items = objects(6);
    const q = new RingDeque(items);
    assert.deepEqual(q.remove(index, 2), items.splice(index, 2));
    check(q, items);
  }
});

test('wrapped interior deletion clamps count and preserves order', () => {
  const items = objects(7);
  const q = new RingDeque(items);
  for (let i = 0; i < 5; i++) {
    q.push(q.shift());
    items.push(items.shift());
  }
  assert.deepEqual(q.remove(2, 2), items.splice(2, 2));
  check(q, items);
  assert.deepEqual(q.remove(-3, 100), items.splice(-3, 100));
  check(q, items);
});

test('splice supports oversized, omitted and out-of-range counts or indices safely', () => {
  const q = new RingDeque([1, 2, 3]);
  assert.equal(q.splice(-4, 0, 8), undefined);
  assert.deepEqual(q.splice(2, 100, 4), [3]);
  assert.deepEqual(q.splice(1, undefined, 5), [2]);
  assert.equal(q.splice(q.length, 4, 6), undefined);
  check(q, [1, 5, 4, 6]);
});

test('bounded construction keeps newest values and splice evicts opposite its insertion side', () => {
  const values = objects(6);
  const q = new RingDeque(values, { capacity: 4 });
  check(q, values.slice(2));
  assert.deepEqual(q.splice(1, 0, values[0], values[1]), []);
  check(q, [values[2], values[0], values[1], values[3]]);
  assert.deepEqual(q.splice(3, 0, values[4]), []);
  check(q, [values[0], values[1], values[4], values[3]]);
  assert.equal(q.push(values[5]), 4);
  assert.equal(q.unshift(values[2]), 4);
  check(q, [values[2], values[1], values[4], values[3]]);
  q.clear();
  check(q, []);
  q.push(values[0]);
  check(q, [values[0]]);
  q.clear();
  assert.deepEqual(q.splice(0, 0, ...values), []);
  check(q, values.slice(0, 4));
});

test('empty and irregular arguments have bounded, deterministic behavior', () => {
  const q = new RingDeque([undefined, null, NaN, Symbol('element')], {
    capacity: 0,
  });
  assert.equal(q.push(), 4);
  assert.equal(q.unshift(), 4);
  assert.equal(q.push(undefined), 5);
  for (const bad of [Symbol(), 1n, {}, '1', 0.1, Infinity, NaN, 2 ** 32]) {
    assert.equal(q.get(bad), undefined);
    assert.equal(q.removeOne(bad), undefined);
    assert.equal(q.remove(bad, 1), undefined);
    assert.equal(q.splice(bad, 0, 8), undefined);
  }
  for (const bad of [Symbol(), 1n, {}, '1', null, 0.1, -1, -Infinity, NaN]) {
    assert.equal(q.remove(0, bad), undefined);
    assert.equal(q.splice(0, bad, 8), undefined);
  }
  for (const bad of [-1, 0.5, NaN, -Infinity, 2 ** 30, '2', null]) {
    assert.throws(
      () => new RingDeque(undefined, { capacity: bad }),
      RangeError,
    );
  }
  const tail = q.toArray().slice(-2);
  assert.deepEqual(q.remove(-2, Infinity), tail);
});

test('wrapped growth and shrink preserve spare slot and release objects', () => {
  const values = objects(70000);
  const q = new RingDeque();
  for (const value of values) q.unshift(value);
  check(q, values.slice().reverse());
  const grown = q._list.length;
  const compact = new RingDeque(values);
  while (compact.length > 20000) compact.pop();
  assert.ok(compact._list.length < grown);
  check(compact, values.slice(0, 20000));
  compact.clear();
  check(compact, []);
  compact.push(values[0]);
  assert.equal(compact.shift(), values[0]);
  check(compact, []);
});

test('sparse construction copies holes and bounds huge input before allocation', () => {
  const items = new Array(2 ** 30);
  const last = {};
  items[items.length - 1] = last;
  assert.throws(() => new RingDeque(items), RangeError);
  const q = new RingDeque(items, { capacity: 2 });
  check(q, [undefined, last]);
  const unbounded = new RingDeque([1, 2], { capacity: Infinity });
  assert.equal(unbounded.push(3), 3);
  check(unbounded, [1, 2, 3]);
});
