'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { performance } = require('node:perf_hooks');
const os = require('node:os');
const RingDeque = require('../src/ringdeque.cjs');
const Denque = require('denque');
const { Deque } = require('js-sdsl');

const seed = 1739;
const warmup = 5;
const trials = 9;
const sizes = [1024, 16384];
const variants = ['ringdeque', 'reserved', 'denque', 'js-sdsl', 'array'];

function create(name, n) {
  if (name === 'array') return [];
  if (name === 'js-sdsl') return new Deque();
  if (name === 'denque') return new Denque();
  if (name === 'reserved')
    return new RingDeque(undefined, { initialCapacity: n });
  return new RingDeque();
}

function operations(name) {
  if (name === 'js-sdsl')
    return {
      push: (q, v) => q.pushBack(v),
      shift: (q) => q.popFront(),
      pop: (q) => q.popBack(),
      get: (q, i) => q.getElementByPos(i),
      remove: (q, i) => q.eraseElementByPos(i),
      values: (q) => q,
    };
  const array = name === 'array';
  return {
    push: (q, v) => q.push(v),
    shift: (q) => q.shift(),
    pop: (q) => q.pop(),
    get: array ? (q, i) => q[i] : (q, i) => q.get(i),
    remove: array ? (q, i) => q.splice(i, 1) : (q, i) => q.removeOne(i),
    values: name === 'denque' ? (q) => q.toArray() : (q) => q,
  };
}

function measure(name, n) {
  const { push, shift, pop, get, remove, values } = operations(name);
  const repeats = Math.ceil(131072 / n);
  let state = seed;
  const indices = Array.from({ length: n }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * n);
  });
  function fill() {
    const q = create(name, n);
    for (let i = 0; i < n; i++) push(q, i);
    return q;
  }
  const tasks = {
    fill: () => get(fill(), n - 1),
    fifo(q) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const item = shift(q);
        push(q, item);
        sum += item;
      }
      return sum;
    },
    lifo(q) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        push(q, i);
        sum += pop(q);
      }
      return sum;
    },
    lookup(q) {
      let sum = 0;
      for (const i of indices) sum += get(q, i);
      return sum;
    },
    remove(q) {
      let sum = 0;
      for (let i = 0; i < 32; i++) {
        const middle = n >>> 1;
        sum += get(q, middle);
        remove(q, middle);
      }
      return sum;
    },
    iterate(q) {
      let sum = 0;
      for (const value of values(q)) sum += value;
      return sum;
    },
  };
  function sample(task) {
    if (task === 'heap') {
      // Retain equal populations of live numeric queues across GC.
      globalThis.gc();
      const before = process.memoryUsage().heapUsed;
      const queues = Array.from({ length: repeats }, fill);
      globalThis.gc();
      const bytes = process.memoryUsage().heapUsed - before;
      assert.equal(
        queues.reduce((sum, q) => sum + get(q, n - 1), 0),
        repeats * (n - 1),
      );
      return bytes / repeats;
    }
    const run = tasks[task];
    const queues = task === 'fill' ? [] : Array.from({ length: repeats }, fill);
    let sum = 0;
    const start = performance.now();
    for (let i = 0; i < repeats; i++) sum += run(queues[i]);
    const elapsed = performance.now() - start;
    let expected = (n * (n - 1)) / 2;
    if (task === 'lookup') expected = indices.reduce((a, b) => a + b, 0);
    if (task === 'fill') expected = n - 1;
    if (task === 'remove') expected = 32 * (n / 2) + 496;
    assert.equal(sum, repeats * expected);
    if (queues.length) {
      const expectedItems = Array.from({ length: n }, (_, i) => i);
      if (task === 'remove') expectedItems.splice(n / 2, 32);
      assert.deepEqual(Array.from(values(queues[0])), expectedItems);
    }
    return elapsed;
  }
  const results = {};
  for (const task of [...Object.keys(tasks), 'heap']) {
    if (task === 'remove') {
      const probe = fill();
      remove(probe, n / 2);
      const actual = Array.from(values(probe));
      assert.equal(actual.length, n - 1);
      const mismatch = actual.findIndex(
        (value, i) => value !== (i < n / 2 ? i : i + 1),
      );
      if (
        name === 'js-sdsl' &&
        mismatch === n / 2 + 1 &&
        actual[mismatch] === mismatch
      ) {
        results[task] = {
          excluded: 'Incorrect position after eraseElementByPos',
          mismatch,
          actual: actual[mismatch],
          expected: mismatch + 1,
        };
        continue;
      }
      assert.equal(mismatch, -1);
    }
    const samples = [];
    for (let i = -warmup; i < trials; i++) {
      const result = sample(task);
      if (i >= 0) samples.push(Number(result.toFixed(4)));
    }
    results[task] = {
      median: samples.slice().sort((a, b) => a - b)[trials >>> 1],
      samples,
    };
  }
  return { name, n, repeats, results };
}

if (process.argv[2] === '--sample') {
  console.log(
    JSON.stringify(measure(process.argv[3], Number(process.argv[4]))),
  );
} else {
  const manifest = require('../package.json');
  console.log(
    JSON.stringify({
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      cpu: os.cpus()[0].model,
      ringdeque: manifest.version,
      denque: manifest.devDependencies.denque,
      jsSdsl: manifest.devDependencies['js-sdsl'],
      seed,
      warmup,
      trials,
    }),
  );
  for (const size of sizes) {
    for (const variant of variants) {
      const line = execFileSync(
        process.execPath,
        ['--expose-gc', __filename, '--sample', variant, String(size)],
        { encoding: 'utf8' },
      );
      process.stdout.write(line);
    }
  }
}
