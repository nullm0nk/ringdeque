# RingDeque

[![npm version](https://img.shields.io/npm/v/ringdeque)](https://www.npmjs.com/package/ringdeque)
[![CI](https://github.com/nullm0nk/ringdeque/actions/workflows/integration.yml/badge.svg?branch=main)](https://github.com/nullm0nk/ringdeque/actions/workflows/integration.yml)
[![License](https://img.shields.io/npm/l/ringdeque)](https://github.com/nullm0nk/ringdeque/blob/main/LICENSE)

> Modified from the Denque 2.1.0 README for RingDeque. See [UPSTREAM.md](UPSTREAM.md).

RingDeque is a double-ended queue backed by a circular buffer. It has zero runtime dependencies, ships bundled TypeScript declarations, and shares one constructor across CommonJS and ESM.

## Why RingDeque?

RingDeque builds on Denque's circular buffer with modern imports, accurate types, and fixes for wrapped edits and removed references. The [roadmap](ROADMAP.md) describes the community requests planned for the next release.

## Install

```sh
npm install ringdeque
```

The package targets Node.js 22, 24, and 26. For browsers, use a bundler that supports CommonJS interoperability. The declarations are tested with TypeScript 6.0.3 using NodeNext and bundler resolution.

## Usage

```ts
import { RingDeque, type RingDequeOptions } from 'ringdeque';

const options: RingDequeOptions = { capacity: 10 };
const queue = new RingDeque<number>([1, 2, 3], options);
queue.push(4); // 4
queue.peekBack(); // 4
```

ESM also supports a default import. In CommonJS, require the constructor directly.

```js
const RingDeque = require('ringdeque');

const queue = new RingDeque([1, 2, 3]);
queue.shift(); // 1

const stack = new RingDeque();
stack.push('first');
stack.push('last');
stack.pop(); // 'last'
```

Use `push` and `unshift` to insert at the back and front, and `pop` and `shift` to remove from those ends. A positive `capacity` caps the number of retained items. When full, inserting at one end evicts from the opposite end. Construction keeps the last `capacity` items.

End operations are amortized O(1) and reads by index are O(1). Interior edits, resizing, and copying can take linear time. See the [API reference](docs/API.md) for return values, negative indices, sparse arrays, and bounded splice behavior. The [migration guide](docs/MIGRATION.md) covers changes from Denque.

## Iteration and rotation in 0.2.0

Use a deque to cycle through a turn order. Positive steps move the last item to the front. A negative step moves the first item to the back.

```js
const RingDeque = require('ringdeque');
const turns = new RingDeque(new Set(['Ada', 'Sam', 'Jo']));
const original = turns.values();
turns.rotate(-1);
turns.replaceAt(0, 'Lee'); // 'Sam'
[...turns]; // ['Lee', 'Jo', 'Ada']
[...original]; // ['Ada', 'Sam', 'Jo']
```

Each iterator takes a shallow snapshot when created. Later edits leave its order intact. For a single read, use `peek()` or `get(index)` to avoid copying the deque.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the upstream requests and remaining design questions.

## License and attribution

RingDeque is independently maintained and derives from [Invertase's Denque](https://github.com/invertase/denque). See [LICENSE](LICENSE), [NOTICE](NOTICE), and [UPSTREAM.md](UPSTREAM.md) for the Apache-2.0 license, attribution, and exact source revision.
