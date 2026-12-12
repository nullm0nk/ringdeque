// Modified from Denque 2.1.0 for RingDeque. See UPSTREAM.md.

declare class RingDeque<T = unknown> {
  constructor(items?: readonly T[] | Iterable<T>, options?: RingDeque.Options);

  readonly length: number;
  size(): number;
  isEmpty(): boolean;

  push(): number;
  push(item: T): number;
  unshift(): number;
  unshift(item: T): number;
  pop(): T | undefined;
  shift(): T | undefined;

  peek(): T | undefined;
  peekFront(): T | undefined;
  peekBack(): T | undefined;
  peekAt(index: number): T | undefined;
  get(index: number): T | undefined;

  values(): IterableIterator<T>;
  [Symbol.iterator](): IterableIterator<T>;
  replaceAt(index: number, value: T): T | undefined;
  rotate(steps?: number): void;

  delete(value: T): boolean;
  deleteWhere(predicate: (value: T, index: number) => boolean): boolean;
  removeOne(index: number): T | undefined;
  remove(index: number, count?: number): T[] | undefined;
  splice(index: number, count?: number, ...items: T[]): T[] | undefined;

  clear(): void;
  toArray(): T[];
}

declare namespace RingDeque {
  interface Options {
    capacity?: number;
    initialCapacity?: number;
  }
}

export = RingDeque;
