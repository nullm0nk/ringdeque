import Default, { RingDeque, type RingDequeOptions } from 'ringdeque';

const opts: RingDequeOptions = { capacity: 4 };
const queue = new Default([true], opts);
const match: RingDeque<boolean> = queue;
export const item: boolean | undefined = match.pop();
