import RingDeque = require('ringdeque');

const options: RingDeque.Options = { capacity: 3 };
const deque = new RingDeque([1, 2] as readonly number[], options);
const length: number = deque.push();
const first: number | undefined = deque.peek();
const removed: number[] | undefined = deque.remove(-1);
const empty = new RingDeque();
const unknownItem: unknown = empty.shift();
const optional = new RingDeque<string | undefined>(undefined, options);
optional.push(undefined);
optional.unshift(undefined);
deque.unshift();
deque.splice(0);
deque.splice(1, undefined, 3);
export { length, first, removed, unknownItem };
