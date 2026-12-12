import Default, { RingDeque, type RingDequeOptions } from 'npm:ringdeque';

const options: RingDequeOptions = { initialCapacity: 8, capacity: 3 };
const queue = new Default(new Set([1, 2, 3, 4]), options);
const first: number | undefined = queue.peek();
const snapshot: number[] = [...queue];
queue.rotate();
if (
  Default !== RingDeque ||
  first !== 2 ||
  snapshot.join() !== '2,3,4' ||
  !queue.delete(4) ||
  !queue.deleteWhere((value, index) => value === index + 2) ||
  queue.replaceAt(-1, 5) !== 3 ||
  queue.peek() !== 5
) {
  throw new Error('Unexpected RingDeque behavior in Deno');
}
if (false) {
  // @ts-expect-error inferred elements are numbers
  queue.push('wrong');
}
