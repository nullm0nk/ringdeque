import Default, { RingDeque } from 'ringdeque';

const queue = new RingDeque([2, 3], { capacity: 3 });
queue.unshift(1);
queue.push(4);
if (Default !== RingDeque || queue.shift() !== 2 || queue.peekBack() !== 4) {
  throw new Error('Bundled deque behavior differs');
}
const turns = new RingDeque(new Set([1, 2, 3]));
const snapshot = turns.values();
turns.rotate();
if (
  turns.replaceAt(-1, 4) !== 2 ||
  [...turns].join() !== '3,1,4' ||
  [...snapshot].join() !== '1,2,3'
)
  throw new Error('Bundled iteration and edits differ');

const jobs = new RingDeque([NaN, 1, 2], { initialCapacity: 8 });
if (
  !jobs.delete(NaN) ||
  !jobs.deleteWhere((value) => value === 1) ||
  jobs.peek() !== 2
) {
  throw new Error('Bundled deletion differs');
}
document.body.textContent = 'ringdeque-browser-ok';
