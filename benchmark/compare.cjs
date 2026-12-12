'use strict';

const { execFileSync } = require('node:child_process');
const { performance } = require('node:perf_hooks');
const os = require('node:os');
const path = require('node:path');
const candidate = require.resolve('../src/ringdeque.cjs');
const seed = 1739;

const workloads = {
  fifo(q, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      q.push(i);
      sum += q.shift();
    }
    return sum;
  },
  lifo(q, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      q.push(i);
      sum += q.pop();
    }
    return sum;
  },
  bothEnds(q, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      q.unshift(i);
      q.push(i);
      sum += q.shift() + q.pop();
    }
    return sum;
  },
  lookup(q, n) {
    let sum = 0;
    for (let i = 0; i < n; i++)
      sum += q.get((Math.imul(i, seed) >>> 0) % q.length);
    return sum;
  },
  growth(q, n) {
    for (let i = 0; i < n; i++) q.unshift(i);
    return q.length + q.peekBack();
  },
  construction(q, n, Queue, input) {
    return new Queue(input).peekBack();
  },
  toArray(q) {
    const items = q.toArray();
    return items.length + items[0];
  },
  interior(q, n) {
    const removed = q.remove(n >>> 2, 16);
    return removed[0] + q.splice(n >>> 1, 4, 1, 2, 3, 4)[0] + q.length;
  },
  bounded(q, n) {
    for (let i = 0; i < n; i++) q.push(i);
    return q.length + q.peekFront();
  },
};

function measure(Queue, name, n, input) {
  const repetitions = Math.ceil(300000 / n);
  let elapsed = 0;
  let checksum = 0;
  for (let repeat = 0; repeat < repetitions; repeat++) {
    const hasInput = ['lookup', 'toArray', 'interior'].includes(name);
    const q = new Queue(
      hasInput ? input : undefined,
      name === 'bounded' ? { capacity: 127 } : undefined,
    );
    if (name === 'lookup') {
      for (let i = 0; i < n + 1; i++) q.push(q.shift());
    }
    const start = performance.now();
    checksum += workloads[name](q, n, Queue, input);
    elapsed += performance.now() - start;
  }
  return { ms: Number(elapsed.toFixed(4)), checksum };
}

const warmup = 8;
const trials = 9;

function sample(Queue, name, n) {
  const input = Array.from({ length: n }, (_, i) => i);
  const results = [];
  for (let i = -warmup; i < trials; i++) {
    const row = measure(Queue, name, n, input);
    if (!Number.isFinite(row.checksum))
      throw new Error(`Invalid checksum: ${name}`);
    if (i >= 0) results.push(row);
  }
  return results;
}

if (process.argv[2] === '--sample') {
  const [, , , source, name, n] = process.argv;
  console.log(JSON.stringify(sample(require(source), name, Number(n))));
} else {
  console.log(
    JSON.stringify({
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      cpu: os.cpus()[0].model,
      seed,
      warmup,
      trials,
      targetItemsPerTrial: 300000,
    }),
  );
  const variants = process.argv[2]
    ? [
        ['baseline', path.resolve(process.argv[2])],
        ['candidate', candidate],
      ]
    : [['candidate', candidate]];
  for (const n of [1024, 16384]) {
    for (const name of Object.keys(workloads)) {
      const results = Object.fromEntries(
        variants.map(([label, source]) => [
          label,
          JSON.parse(
            execFileSync(
              process.execPath,
              [__filename, '--sample', source, name, String(n)],
              { encoding: 'utf8' },
            ),
          ),
        ]),
      );
      const checksums = new Set(
        Object.values(results)
          .flat()
          .map((row) => row.checksum),
      );
      if (checksums.size !== 1)
        throw new Error(`Implementations disagree: ${name} (${n})`);
      const medians = Object.fromEntries(
        Object.entries(results).map(([label, rows]) => [
          label,
          rows.map((row) => row.ms).sort((a, b) => a - b)[trials >>> 1],
        ]),
      );
      console.log(JSON.stringify({ name, n, medians, results }));
    }
  }
}
