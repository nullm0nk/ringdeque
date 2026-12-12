# Deque benchmarks for RingDeque 0.3.0

Run `npm ci --ignore-scripts` and `npm run bench:compare` from the repository
root. The script emits JSON lines with each trial, median and environment.
This run used Node 26.15.0 on Linux x64, AMD Ryzen 5 5600G, seed 1739,
five warmups and nine timed trials. Each implementation and size ran in a
fresh process. [Raw results](results-0.3.0.jsonl)

## Results

Time columns show median milliseconds per trial, lower is faster. Heap shows
approximate KiB per populated queue. Reserved means RingDeque with
`initialCapacity` equal to the item count. Each row covers 131,072 total
items split among 128 or eight queues respectively.

| Implementation     | Items per queue |  Fill |    FIFO |  LIFO | Lookup |   Remove | Iterate | Heap KiB |
| ------------------ | --------------: | ----: | ------: | ----: | -----: | -------: | ------: | -------: |
| RingDeque          |            1024 | 0.932 |   0.823 | 0.814 |  0.862 |    1.675 |   1.606 |   16.125 |
| RingDeque reserved |            1024 | 0.627 |   0.693 | 0.559 |  0.701 |    1.682 |   0.657 |   16.125 |
| Denque 2.1.0       |            1024 | 0.919 |   0.887 | 0.874 |  0.834 |    1.724 |   0.666 |   16.118 |
| js-sdsl 4.4.2      |            1024 | 1.035 |   0.697 | 0.566 |  0.789 | Excluded |   2.306 |   32.321 |
| Array              |            1024 | 0.531 |   5.488 | 0.215 |  0.219 |    0.274 |   0.109 |   10.125 |
| RingDeque          |           16384 | 0.846 |   0.853 | 0.902 |  0.640 |    1.675 |   1.100 |  256.137 |
| RingDeque reserved |           16384 | 0.538 |   0.715 | 0.745 |  0.625 |    1.725 |   0.655 |  256.137 |
| Denque 2.1.0       |           16384 | 0.713 |   0.817 | 0.805 |  0.878 |    1.680 |   0.685 |  256.129 |
| js-sdsl 4.4.2      |           16384 | 0.687 |   0.779 | 0.727 |  1.746 | Excluded |   2.158 |  128.467 |
| Array              |           16384 | 0.394 | 209.157 | 0.205 |  0.165 |    0.233 |   0.058 |  176.490 |

The matching hint reduced fill time at both sizes. With power-of-two item
counts both configurations ended with the same backing length. The extra
slot required by the ring means that a 1,024-item hint reserves 2,048 slots.
Overestimating can retain unnecessary memory. These measurements depend on
the runtime, CPU, GC and workload. Differences outside fill include run-to-run
noise and differences in how V8 optimizes arrays and adapter calls.

## Workloads and limits

- Fill times construction plus sustained back insertion of sequential integers.
  Other timings start with populated queues. FIFO cycles each value from the
  front to the back. LIFO pushes and pops a temporary item per position.
- Lookup reads one seeded random position per item. Remove reads and deletes
  the same middle position 32 times per queue. The script checks the sums
  and compares a resulting queue with an independent array.
- For js-sdsl 4.4.2 the single-removal check failed at positions 513 and
  8,193. A smaller reproduction starts with 0 through 7, calls
  `eraseElementByPos(4)` and yields `[0, 1, 2, 3, 5, 5, 6]`.
  Those timings are excluded because the resulting sequence differs.
- Iteration sums all elements. RingDeque snapshots, Denque uses toArray,
  and js-sdsl and arrays use their native iterators. No mutation occurs.
- Heap estimates divide the change in V8 heapUsed after forced collections
  by the number of live queues. They include storage and instance overhead.
  Temporary allocation peaks and total process memory are outside the measure.
