/** Dense arrays of numbers; mutating helpers. Index validation is deliberate. */
function indexIn(index: number, length: number, allowEnd = false) {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= length + Number(allowEnd)
  ) {
    throw new RangeError('Index outside the operation’s valid range');
  }
}

export function readAt(values: readonly number[], index: number): number {
  indexIn(index, values.length);
  return values[index]!;
}

export function updateAt(values: number[], index: number, value: number): void {
  indexIn(index, values.length);
  values[index] = value;
}

export function insertAt(values: number[], index: number, value: number): void {
  indexIn(index, values.length, true);
  for (let j = values.length; j > index; j--) {
    values[j] = values[j - 1]!;
  }
  values[index] = value;
}

export function append(values: number[], value: number): void {
  insertAt(values, values.length, value);
}

export function removeAt(values: number[], index: number): number {
  indexIn(index, values.length);
  const removed = values[index]!;
  for (let j = index; j < values.length - 1; j++) {
    values[j] = values[j + 1]!;
  }
  values.length -= 1;
  return removed;
}

/** The illustrative address model drawn in the lesson's memory figure. */
export const ADDRESS_BASE = 1000;
export const CELL_WIDTH = 4;
export function addressOf(
  index: number,
  base = ADDRESS_BASE,
  width = CELL_WIDTH,
): number {
  if (!Number.isInteger(index) || index < 0)
    throw new RangeError('Index must be a non-negative integer');
  return base + index * width;
}

export interface InsertResult {
  values: number[];
  capacity: number;
  /** Values copied from the old buffer into a new one during growth. */
  copies: number;
  /** Values moved one place right to open the gap. */
  shifts: number;
}

/**
 * Insert into a dynamic array that holds `values` in a buffer of `capacity`
 * cells. A full buffer doubles first, copying every value; then the suffix
 * from `index` shifts right one place. The input is not mutated.
 */
export function insertWithGrowth(
  values: readonly number[],
  capacity: number,
  index: number,
  value: number,
): InsertResult {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity < values.length)
    throw new RangeError('Capacity must be a positive integer ≥ length');
  indexIn(index, values.length, true);
  let copies = 0;
  let size = capacity;
  if (values.length === capacity) {
    size = capacity * 2;
    copies = values.length;
  }
  const next = [...values];
  insertAt(next, index, value);
  return {
    values: next,
    capacity: size,
    copies,
    shifts: values.length - index,
  };
}

export type GrowthPolicy = 'double' | 'plus-one';

/**
 * Cumulative values copied by resizes after each of `appends` appends to an
 * empty dynamic array that starts with `initialCapacity` cells. Entry k − 1 is
 * the total after k appends.
 */
export function growthCopies(
  appends: number,
  initialCapacity: number,
  policy: GrowthPolicy,
): number[] {
  if (!Number.isInteger(appends) || appends < 0)
    throw new RangeError('Appends must be a non-negative integer');
  if (!Number.isInteger(initialCapacity) || initialCapacity < 1)
    throw new RangeError('Initial capacity must be a positive integer');
  const totals: number[] = [];
  let length = 0;
  let capacity = initialCapacity;
  let copied = 0;
  for (let k = 0; k < appends; k++) {
    if (length === capacity) {
      copied += length;
      capacity = policy === 'double' ? capacity * 2 : capacity + 1;
    }
    length++;
    totals.push(copied);
  }
  return totals;
}
