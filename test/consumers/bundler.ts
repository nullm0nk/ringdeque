import Default, { RingDeque, type RingDequeOptions } from 'ringdeque';

const opts: RingDequeOptions = { capacity: 4 };
const queue = new Default([true], opts);
const match: RingDeque<boolean> = queue;
export const item: boolean | undefined = match.pop();

const typed = new Default(new Uint8Array([1, 2]));
typed.rotate(1);
export const previous: number | undefined = typed.replaceAt(0, 3);
export const snapshot: number[] = Array.from(typed.values());
export const copy: number[] = [...typed];
