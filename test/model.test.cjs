'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fc = require('fast-check');
const RingDeque = require('../src/ringdeque.cjs');
const { check } = require('./check-ring.cjs');

const values = [
  0,
  '',
  false,
  undefined,
  null,
  NaN,
  Symbol('item'),
  { item: 1 },
  { item: 1 },
];
const item = fc.constantFrom(...values);
const operation = fc.record({
  name: fc.constantFrom(
    'push',
    'unshift',
    'pop',
    'shift',
    'get',
    'rotate',
    'replaceAt',
    'delete',
    'deleteWhere',
    'removeOne',
    'remove',
    'splice',
    'clear',
  ),
  index: fc.integer({ min: -40, max: 40 }),
  count: fc.oneof(
    fc.constant(undefined),
    fc.integer({ min: 0, max: 8 }),
    fc.constant(100),
  ),
  inserts: fc.array(item, { maxLength: 6 }),
  value: item,
});

for (const capacity of [0, 1, 3, 9, 31]) {
  test(`array model with capacity ${capacity}`, () => {
    fc.assert(
      fc.property(
        fc.array(item, { maxLength: 60 }),
        fc.array(operation, { maxLength: 180 }),
        fc.integer({ min: 0, max: 48 }),
        (input, operations, initialCapacity) => {
          const model = capacity ? input.slice(-capacity) : input.slice();
          const queue = new RingDeque(input.values(), {
            capacity,
            initialCapacity,
          });
          check(queue, model);
          for (const { name, index, count, inserts, value } of operations) {
            const length = model.length;
            const pos = index < 0 ? index + length : index;
            const valid = pos >= 0 && pos < length;
            const deletion = count ?? 1;
            let actual;
            let expected;
            switch (name) {
              case 'push':
                actual = queue.push(value);
                model.push(value);
                if (capacity && model.length > capacity) model.shift();
                expected = model.length;
                break;
              case 'unshift':
                actual = queue.unshift(value);
                model.unshift(value);
                if (capacity && model.length > capacity) model.pop();
                expected = model.length;
                break;
              case 'shift':
              case 'pop':
                actual = queue[name]();
                expected = model[name]();
                break;
              case 'rotate':
                actual = queue.rotate(index);
                if (length) {
                  const offset = ((-index % length) + length) % length;
                  model.push(...model.splice(0, offset));
                }
                break;
              case 'replaceAt':
                actual = queue.replaceAt(index, value);
                if (valid) {
                  expected = model[pos];
                  model[pos] = value;
                }
                assert.ok(Object.is(actual, expected));
                break;
              case 'get':
                actual = queue.get(index);
                expected = valid ? model[pos] : undefined;
                break;
              case 'delete':
              case 'deleteWhere': {
                const found =
                  name === 'delete'
                    ? model.findIndex(
                        (entry) => entry === value || Object.is(entry, value),
                      )
                    : model.findIndex(
                        (entry, i) => i >= index && Object.is(entry, value),
                      );
                expected = found >= 0;
                if (expected) model.splice(found, 1);
                actual =
                  name === 'delete'
                    ? queue.delete(value)
                    : queue.deleteWhere(
                        (entry, i) => i >= index && Object.is(entry, value),
                      );
                break;
              }
              case 'removeOne':
                actual = queue.removeOne(index);
                expected = valid ? model.splice(pos, 1)[0] : undefined;
                break;
              case 'remove':
                actual = queue.remove(index, count);
                expected =
                  valid && deletion > 0
                    ? model.splice(pos, deletion)
                    : undefined;
                break;
              case 'splice':
                actual = queue.splice(index, count, ...inserts);
                if (
                  (valid && (inserts.length || deletion > 0)) ||
                  (pos === length && inserts.length)
                ) {
                  expected = model.splice(pos, deletion, ...inserts);
                  if (pos === length && deletion > 0) expected = undefined;
                  if (capacity && model.length > capacity) {
                    if (length === 0 || pos < length / 2)
                      model.length = capacity;
                    else model.splice(0, model.length - capacity);
                  }
                }
                break;
              case 'clear':
                actual = queue.clear();
                model.length = 0;
                break;
            }
            assert.deepEqual(actual, expected, name);
            assert.deepEqual([...queue], model);
            check(queue, model);
          }
        },
      ),
      {
        seed: 1739 + capacity,
        numRuns: 200,
        ...(process.env.RINGDEQUE_FC_PATH
          ? { path: process.env.RINGDEQUE_FC_PATH }
          : {}),
      },
    );
  });
}
