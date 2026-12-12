import Default, { RingDeque } from 'ringdeque';

const queue = new RingDeque([2, 3], { capacity: 3 });
queue.unshift(1);
queue.push(4);
if (Default !== RingDeque || queue.shift() !== 2 || queue.peekBack() !== 4) {
  throw new Error('Bundled deque behavior differs');
}
document.body.textContent = 'ringdeque-browser-ok';
