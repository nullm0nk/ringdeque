// Modified from Denque 2.1.0 for RingDeque. See UPSTREAM.md.
'use strict';

const MAX_LENGTH = 2 ** 30 - 1;
const MAX_INITIAL_CAPACITY = 2 ** 20 - 1;

function rejectMutation() {
  throw new TypeError('Cannot mutate this deque during deleteWhere');
}

/**
 * Custom implementation of a double ended queue.
 */
function RingDeque(items, options) {
  const capacity = options?.capacity;
  if (
    capacity !== undefined &&
    capacity !== Infinity &&
    (!Number.isInteger(capacity) || capacity < 0 || capacity > MAX_LENGTH)
  ) {
    throw new RangeError(
      'capacity must be an integer from 0 to ' + MAX_LENGTH + ' or Infinity',
    );
  }
  this._capacity = capacity === Infinity ? undefined : capacity;

  const hint = options?.initialCapacity;
  if (
    hint !== undefined &&
    (!Number.isInteger(hint) || hint < 0 || hint > MAX_INITIAL_CAPACITY)
  ) {
    throw new RangeError(
      'initialCapacity must be an integer from 0 to ' + MAX_INITIAL_CAPACITY,
    );
  }
  const initial = Math.min(hint ?? 0, this._capacity || MAX_LENGTH);
  this._inPredicate = false;
  this._head = 0;
  this._tail = 0;

  if (Array.isArray(items)) {
    this._fromArray(items, initial);
  } else {
    const slots = initial ? this._nextPowerOf2(initial) : 4;
    this._capacityMask = slots - 1;
    this._list = new Array(slots);
    if (items !== undefined && items !== null) appendIterable(this, items);
  }
}

function appendIterable(queue, items) {
  const iterator = items[Symbol.iterator];
  if (iterator === undefined || iterator === null) return;
  // Read a custom iterator getter once. for-of handles IteratorClose.
  const source = {
    [Symbol.iterator]: () => Reflect.apply(iterator, items, []),
  };
  for (const item of source) queue.push(item);
}

/**
 * --------------
 *  PUBLIC API
 * -------------
 */

/**
 * Returns the item at the specified index from the list.
 * 0 is the first element, 1 is the second, and so on...
 * Elements at negative values are that many from the end: -1 is one before the end
 * (the last element), -2 is two before the end (one before last), etc.
 * @param index
 * @returns {*}
 */
RingDeque.prototype.peekAt = function peekAt(index) {
  var i = index;
  // expect a number or return undefined
  if (typeof i !== 'number' || i !== (i | 0)) {
    return void 0;
  }
  var len = this.size();
  if (i >= len || i < -len) return undefined;
  if (i < 0) i += len;
  i = (this._head + i) & this._capacityMask;
  return this._list[i];
};

RingDeque.prototype.replaceAt = function replaceAt(index, value) {
  if (this._inPredicate) rejectMutation();
  if (arguments.length < 2 || !Number.isInteger(index)) return undefined;
  const size = this.size();
  if (index < 0) index += size;
  if (index < 0 || index >= size) return undefined;
  const slot = (this._head + index) & this._capacityMask;
  const previous = this._list[slot];
  this._list[slot] = value;
  return previous;
};

RingDeque.prototype.rotate = function rotate(steps = 1) {
  if (this._inPredicate) rejectMutation();
  if (!Number.isSafeInteger(steps))
    throw new RangeError('steps must be a safe integer');
  const size = this.size();
  if (size < 2) return;

  // Each turn moves one endpoint into a spare slot at the other end.
  let turns = steps % size;
  if (turns > size / 2) turns -= size;
  if (turns < -size / 2) turns += size;
  const list = this._list;
  const mask = this._capacityMask;
  while (turns > 0) {
    this._head = (this._head - 1) & mask;
    this._tail = (this._tail - 1) & mask;
    list[this._head] = list[this._tail];
    list[this._tail] = undefined;
    turns--;
  }
  while (turns < 0) {
    list[this._tail] = list[this._head];
    list[this._head] = undefined;
    this._head = (this._head + 1) & mask;
    this._tail = (this._tail + 1) & mask;
    turns++;
  }
};

/**
 * Alias for peekAt()
 * @param i
 * @returns {*}
 */
RingDeque.prototype.get = function get(i) {
  return this.peekAt(i);
};

/**
 * Returns the first item in the list without removing it.
 * @returns {*}
 */
RingDeque.prototype.peek = function peek() {
  if (this._head === this._tail) return undefined;
  return this._list[this._head];
};

/**
 * Alias for peek()
 * @returns {*}
 */
RingDeque.prototype.peekFront = function peekFront() {
  return this.peek();
};

/**
 * Returns the item that is at the back of the queue without removing it.
 * Uses peekAt(-1)
 */
RingDeque.prototype.peekBack = function peekBack() {
  return this.peekAt(-1);
};

/**
 * Returns the current length of the queue
 * @return {Number}
 */
Object.defineProperty(RingDeque.prototype, 'length', {
  get: function length() {
    return this.size();
  },
});

/**
 * Return the number of items on the list, or 0 if empty.
 * @returns {number}
 */
RingDeque.prototype.size = function size() {
  return (this._tail - this._head) & this._capacityMask;
};

/**
 * Add an item at the beginning of the list.
 * @param item
 */
RingDeque.prototype.unshift = function unshift(item) {
  if (this._inPredicate) rejectMutation();
  if (arguments.length === 0) return this.size();
  var head = (this._head - 1) & this._capacityMask;
  if (head === this._tail && this._capacityMask === MAX_LENGTH) {
    if (!this._capacity)
      throw new RangeError('RingDeque maximum length exceeded');
    this.pop();
  }
  this._head = head;
  this._list[head] = item;
  if (this._tail === this._head) this._growArray();
  var size = (this._tail - this._head) & this._capacityMask;
  if (this._capacity && size > this._capacity) {
    this.pop();
    return size - 1;
  }
  return size;
};

/**
 * Remove and return the first item on the list,
 * Returns undefined if the list is empty.
 * @returns {*}
 */
RingDeque.prototype.shift = function shift() {
  if (this._inPredicate) rejectMutation();
  var head = this._head;
  if (head === this._tail) return undefined;
  var item = this._list[head];
  this._list[head] = undefined;
  this._head = (head + 1) & this._capacityMask;
  if (head < 2 && this._tail > 10000 && this._tail <= this._list.length >>> 2)
    this._shrinkArray();
  return item;
};

/**
 * Add an item to the bottom of the list.
 * @param item
 */
RingDeque.prototype.push = function push(item) {
  if (this._inPredicate) rejectMutation();
  if (arguments.length === 0) return this.size();
  var tail = this._tail;
  var next = (tail + 1) & this._capacityMask;
  if (next === this._head && this._capacityMask === MAX_LENGTH) {
    if (!this._capacity)
      throw new RangeError('RingDeque maximum length exceeded');
    this.shift();
  }
  this._list[tail] = item;
  this._tail = next;
  if (this._tail === this._head) {
    this._growArray();
  }
  var size = (this._tail - this._head) & this._capacityMask;
  if (this._capacity && size > this._capacity) {
    this.shift();
    return size - 1;
  }
  return size;
};

/**
 * Remove and return the last item on the list.
 * Returns undefined if the list is empty.
 * @returns {*}
 */
RingDeque.prototype.pop = function pop() {
  if (this._inPredicate) rejectMutation();
  var tail = this._tail;
  if (tail === this._head) return undefined;
  var len = this._list.length;
  this._tail = (tail - 1 + len) & this._capacityMask;
  var item = this._list[this._tail];
  this._list[this._tail] = undefined;
  if (this._head < 2 && tail > 10000 && tail <= len >>> 2) this._shrinkArray();
  return item;
};

RingDeque.prototype.delete = function deleteValue(value) {
  if (this._inPredicate) rejectMutation();
  if (arguments.length === 0) return false;
  const size = this.size();
  for (let i = 0; i < size; i++) {
    const item = this._list[(this._head + i) & this._capacityMask];
    if (item === value || (Number.isNaN(item) && Number.isNaN(value))) {
      this.removeOne(i);
      return true;
    }
  }
  return false;
};

RingDeque.prototype.deleteWhere = function deleteWhere(predicate) {
  if (this._inPredicate) rejectMutation();
  if (typeof predicate !== 'function')
    throw new TypeError('Expected a predicate');
  const size = this.size();
  let index = 0;
  this._inPredicate = true;
  try {
    for (; index < size; index++) {
      const item = this._list[(this._head + index) & this._capacityMask];
      const matched = predicate(item, index);
      if (typeof matched !== 'boolean')
        throw new TypeError('Predicate must return a boolean');
      if (matched) break;
    }
  } finally {
    this._inPredicate = false;
  }
  if (index === size) return false;
  this.removeOne(index);
  return true;
};

/**
 * Remove and return the item at the specified index from the list.
 * Returns undefined if the list is empty.
 * @param index
 * @returns {*}
 */
RingDeque.prototype.removeOne = function removeOne(index) {
  if (this._inPredicate) rejectMutation();
  var i = index;
  // expect a number or return undefined
  if (typeof i !== 'number' || i !== (i | 0)) {
    return void 0;
  }
  if (this._head === this._tail) return void 0;
  var size = this.size();
  var len = this._list.length;
  if (i >= size || i < -size) return void 0;
  if (i < 0) i += size;
  var logicalIndex = i;
  i = (this._head + i) & this._capacityMask;
  var item = this._list[i];
  var k;
  if (logicalIndex < size / 2) {
    for (k = logicalIndex; k > 0; k--) {
      this._list[i] = this._list[(i = (i - 1 + len) & this._capacityMask)];
    }
    this._list[i] = void 0;
    this._head = (this._head + 1 + len) & this._capacityMask;
  } else {
    for (k = size - 1 - logicalIndex; k > 0; k--) {
      this._list[i] = this._list[(i = (i + 1 + len) & this._capacityMask)];
    }
    this._list[i] = void 0;
    this._tail = (this._tail - 1 + len) & this._capacityMask;
  }
  return item;
};

/**
 * Remove up to count items starting at a logical index.
 */
RingDeque.prototype.remove = function remove(index, count = 1) {
  if (this._inPredicate) rejectMutation();
  const size = this.size();
  if (typeof index !== 'number' || index !== (index | 0)) return undefined;
  if (index < 0) index += size;
  if (
    index < 0 ||
    index >= size ||
    (count !== Infinity && !Number.isInteger(count)) ||
    count < 1
  )
    return undefined;

  if (count === 1) return [this.removeOne(index)];
  count = Math.min(count, size - index);
  return this._edit(index, count, size, null, index < size - index - count);
};

/**
 * Remove and/or insert at a logical index.
 */
RingDeque.prototype.splice = function splice(index, count = 1) {
  if (this._inPredicate) rejectMutation();
  if (arguments.length <= 2) return this.remove(index, count);

  const size = this.size();
  if (typeof index !== 'number' || index !== (index | 0)) return undefined;
  if (index < 0) index += size;
  if (
    index < 0 ||
    index > size ||
    (count !== Infinity && !Number.isInteger(count)) ||
    count < 0
  )
    return undefined;

  const removed = this._edit(
    index,
    Math.min(count, size - index),
    size,
    arguments,
    size === 0 || index < size / 2,
  );
  return count > 0 && index === size ? undefined : removed;
};

/**
 * Soft clear - does not reset capacity.
 */
RingDeque.prototype.clear = function clear() {
  if (this._inPredicate) rejectMutation();
  this._list = new Array(this._list.length);
  this._head = 0;
  this._tail = 0;
};

/**
 * Returns true or false whether the list is empty.
 * @returns {boolean}
 */
RingDeque.prototype.isEmpty = function isEmpty() {
  return this._head === this._tail;
};

/**
 * Returns an array of all queue items.
 * @returns {Array}
 */
RingDeque.prototype.toArray = function toArray() {
  return this._copyArray(false);
};

RingDeque.prototype.values = function values() {
  return this.toArray().values();
};

RingDeque.prototype[Symbol.iterator] = function () {
  return this.values();
};

/**
 * -------------
 *   INTERNALS
 * -------------
 */

/**
 * Move one side of the edit and clear every slot leaving the live range.
 * Work with the original logical size throughout, including when wrapped.
 */
RingDeque.prototype._edit = function _edit(
  index,
  count,
  size,
  args,
  moveFront,
) {
  const insert = args === null ? 0 : args.length - 2;
  const delta = insert - count;
  const nextSize = size + delta;
  if (nextSize > MAX_LENGTH)
    throw new RangeError('RingDeque maximum length exceeded');

  if (nextSize >= this._list.length) {
    const length = this._nextPowerOf2(nextSize);
    this._list = this._copyArray(false, length);
    this._capacityMask = length - 1;
    this._head = 0;
    this._tail = size;
  }

  const list = this._list;
  const mask = this._capacityMask;
  const head = this._head;
  const start = head + index;
  const removed = new Array(count);
  for (let i = 0; i < count; i++) removed[i] = list[(start + i) & mask];

  if (delta !== 0) {
    if (moveFront) {
      if (delta > 0) {
        for (let i = head; i < start; i++)
          list[(i - delta) & mask] = list[i & mask];
      } else {
        for (let i = start - 1; i >= head; i--)
          list[(i - delta) & mask] = list[i & mask];
        for (let i = 0; i < -delta; i++) list[(head + i) & mask] = undefined;
      }
      this._head = (head - delta) & mask;
    } else {
      const end = head + size;
      if (delta > 0) {
        for (let i = end - 1; i >= start + count; i--)
          list[(i + delta) & mask] = list[i & mask];
      } else {
        for (let i = start + count; i < end; i++)
          list[(i + delta) & mask] = list[i & mask];
        for (let i = end + delta; i < end; i++) list[i & mask] = undefined;
      }
      this._tail = (end + delta) & mask;
    }
  }

  const target = this._head + index;
  for (let i = 0; i < insert; i++) list[(target + i) & mask] = args[i + 2];

  if (this._capacity && nextSize > this._capacity) {
    const overflow = nextSize - this._capacity;
    if (moveFront) {
      for (let i = 1; i <= overflow; i++)
        list[(this._tail - i) & mask] = undefined;
      this._tail = (this._tail - overflow) & mask;
    } else {
      for (let i = 0; i < overflow; i++)
        list[(this._head + i) & mask] = undefined;
      this._head = (this._head + overflow) & mask;
    }
  }
  if (this._head < 2 && this._tail > 10000 && this._tail <= list.length >>> 2)
    this._shrinkArray();
  return removed;
};

/**
 * Fills the queue with items from an array
 * For use in the constructor
 * @param array
 * @private
 */
RingDeque.prototype._fromArray = function _fromArray(array, initial) {
  var inputLength = array.length;
  var length = this._capacity
    ? Math.min(inputLength, this._capacity)
    : inputLength;
  if (length > MAX_LENGTH)
    throw new RangeError('RingDeque maximum length exceeded');
  var start = inputLength - length;
  var capacity = this._nextPowerOf2(Math.max(length, initial));

  this._list = new Array(capacity);
  this._capacityMask = capacity - 1;
  this._tail = length;

  var list = this._list;
  for (var i = 0; i < length; i++) list[i] = array[start + i];
};

/**
 *
 * @param fullCopy
 * @param size Initialize the array with a specific size. Will default to the current list size
 * @returns {Array}
 * @private
 */
RingDeque.prototype._copyArray = function _copyArray(fullCopy, size) {
  var src = this._list;
  var capacity = src.length;
  // No prealloc requested and the buffer is contiguous
  if (size === undefined && this._head <= this._tail) {
    return src.slice(this._head, this._tail);
  }

  var dest = new Array(size === undefined ? this.size() : size);

  var k = 0;
  var i;
  if (fullCopy || this._head > this._tail) {
    for (i = this._head; i < capacity; i++) dest[k++] = src[i];
    for (i = 0; i < this._tail; i++) dest[k++] = src[i];
  } else {
    for (i = this._head; i < this._tail; i++) dest[k++] = src[i];
  }

  return dest;
};

/**
 * Grows the internal list array.
 * @private
 */
RingDeque.prototype._growArray = function _growArray() {
  if (this._head !== 0) {
    // double array size and copy existing data, head to end, then beginning to tail.
    var newList = this._copyArray(true, this._list.length << 1);

    this._tail = this._list.length;
    this._head = 0;

    this._list = newList;
  } else {
    this._tail = this._list.length;
    this._list.length <<= 1;
  }

  this._capacityMask = (this._capacityMask << 1) | 1;
};

/**
 * Shrinks the internal list array.
 * @private
 */
RingDeque.prototype._shrinkArray = function _shrinkArray() {
  this._list.length >>>= 1;
  this._capacityMask >>>= 1;
};

/**
 * Find the next power of 2, at least 4
 * @private
 * @param {number} num
 * @returns {number}
 */
RingDeque.prototype._nextPowerOf2 = function _nextPowerOf2(num) {
  var nextPow2 = 1 << (32 - Math.clz32(num));

  return Math.max(nextPow2, 4);
};

module.exports = RingDeque;
