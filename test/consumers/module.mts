import Default, { RingDeque, type RingDequeOptions } from 'ringdeque';
import Require = require('ringdeque');

const options: RingDequeOptions = { capacity: 10 };
const queue = new RingDeque<number>([1, 2, 3], options);
queue.push(4);
queue.peekBack();

const input: readonly string[] = ['a', 'b'];
const inferred = new Default(input);
const values: string[] = inferred.toArray();
const first: string | undefined = inferred.peekFront();
const removed: string[] | undefined = inferred.splice(-1);

const shared: typeof Require = Default;
const sharedBack: typeof RingDeque = shared;
export { values, first, removed, sharedBack };

const letters = new Default('abc');
letters.rotate(-1);
export const previous: string | undefined = letters.replaceAt(0, 'x');
export const snapshot: IterableIterator<string> = letters.values();
export const clone: string[] = [...new RingDeque(letters)];

const jobs = new RingDeque([{ id: 2 }], { initialCapacity: 4 });
export const matched: boolean = jobs.deleteWhere(
  (job, index) => job.id === index,
);
export const deleted: boolean = jobs.delete({ id: 2 });
