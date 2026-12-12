'use strict';

const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const RingDeque = require('../src/ringdeque.cjs');
const baseline = require(process.argv[2]);

// Diagnostic prototypes only. The lazy traversal assumes no concurrent edits.
function* lazy(queue) {
  for (let i = 0; i < queue.length; i++) yield queue.get(i);
}

function measure(name, run) {
  const samples = [];
  let expected;
  for (let trial = -8; trial < 9; trial++) {
    const start = performance.now();
    const result = run();
    const ms = performance.now() - start;
    expected ??= result;
    assert.deepEqual(result, expected);
    if (trial >= 0) samples.push(Number(ms.toFixed(4)));
  }
  const median = samples.slice().sort((a, b) => a - b)[4];
  console.log(JSON.stringify({ name, median, samples, ...expected }));
}

for (const size of [1024, 16384]) {
  const items = Array.from({ length: size }, (_, i) => i);
  const queue = new RingDeque(items);
  const repeats = Math.ceil(1000000 / size);
  for (const [label, iterator] of [
    ['snapshot', () => queue.values()],
    ['lazy', () => lazy(queue)],
  ]) {
    for (const early of [false, true]) {
      measure(label + (early ? '-first' : '-all'), () => {
        let sum = 0;
        for (let i = 0; i < repeats; i++) {
          for (const value of iterator()) {
            sum += value + 1;
            if (early) break;
          }
        }
        assert.equal(sum, repeats * (early ? 1 : (size * (size + 1)) / 2));
        return { size, sum };
      });
    }
  }
  for (const hint of [0, size, size * 8]) {
    function create() {
      const q = new baseline();
      if (hint) {
        const slots = q._nextPowerOf2(hint);
        q._list = new Array(slots);
        q._capacityMask = slots - 1;
      }
      for (let i = 0; i < size; i++) q.push(i);
      return q;
    }
    measure('fill', () => {
      let sum = 0;
      for (let i = 0; i < repeats; i++) sum += create().peekBack();
      return { size, hint, sum };
    });
    const q = create();
    measure('churn', () => {
      let sum = 0;
      for (let i = 0; i < repeats * size; i++) {
        const value = q.shift();
        q.push(value);
        sum += value;
      }
      return { size, hint, sum, slots: q._list.length };
    });
  }
}
