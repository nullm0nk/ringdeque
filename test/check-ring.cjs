'use strict';
const assert = require('node:assert/strict');

function check(q, items) {
  assert.deepEqual(q.toArray(), items);
  assert.equal(q.length, items.length);
  assert.equal(q.isEmpty(), !items.length);
  assert.equal(q.peek(), items[0]);
  assert.equal(q.peekFront(), items[0]);
  assert.equal(q.peekBack(), items.at(-1));
  const length = q._list.length;
  const mask = q._capacityMask;
  assert.equal(length & (length - 1), 0);
  assert.equal(mask, length - 1);
  assert.ok(q._head >= 0 && q._head < length);
  assert.ok(q._tail >= 0 && q._tail < length);
  assert.ok(items.length < length);
  assert.equal((q._head + items.length) & mask, q._tail);
  for (let i = 0; i < items.length; i++) {
    assert.ok(Object.is(q._list[(q._head + i) & mask], items[i]));
    assert.ok(Object.is(q.get(i), items[i]));
    assert.ok(Object.is(q.peekAt(i - items.length), items[i]));
  }
  for (let i = items.length; i < length; i++) {
    assert.equal(
      q._list[(q._head + i) & mask],
      undefined,
      'unused slot retains a value',
    );
  }
}
module.exports = { check };
