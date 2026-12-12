// Modified from Denque 2.1.0 for RingDeque. See UPSTREAM.md.

declare class RingDeque<T = unknown> {
  constructor(array?: readonly T[], options?: RingDeque.Options);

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

  removeOne(index: number): T | undefined;
  remove(index: number, count?: number): T[] | undefined;
  splice(index: number, count?: number, ...items: T[]): T[] | undefined;

  clear(): void;
  toArray(): T[];
}

declare namespace RingDeque {
  interface Options {
    capacity?: number;
  }
}

export = RingDeque;
