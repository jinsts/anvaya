import { insertAt, insertWithGrowth, readAt, removeAt } from './operations';

// TypeScript 6 / Node 24. The helpers mutate this dense numeric array.
export function workedExample() {
  const values = [12, 24, 36, 48];
  insertAt(values, 2, 30);
  const inserted = [...values];
  const read = readAt(values, 2);
  const removed = removeAt(values, 3);
  return { inserted, read, removed, final: values };
}

// The lesson's insertion, counted: a full capacity-4 buffer grows first.
export function arraysExample(): string {
  const worked = workedExample();
  const growth = insertWithGrowth([12, 24, 36, 48], 4, 2, 30);
  return [
    `inserted: [${worked.inserted.join(', ')}]`,
    `read: ${worked.read}`,
    `removed: ${worked.removed}`,
    `final: [${worked.final.join(', ')}]`,
    `insert 30 at 2 into capacity 4: capacity ${growth.capacity}, copies ${growth.copies}, shifts ${growth.shifts}`,
  ].join('\n');
}
