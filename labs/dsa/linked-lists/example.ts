import {
  INSERTED,
  READINGS,
  REMOVED_AT,
  fromValues,
  insertAt,
  linkOrder,
  removeAt,
  toValues,
  type PoolList,
} from './model';

const slots = (list: PoolList) =>
  linkOrder(list)
    .map((slot) => `#${slot}`)
    .join(' → ');

// The arrays lesson's two operations, done by relinking instead of shifting.
export function linkedListsExample(): string {
  const start = fromValues(READINGS);
  const inserted = insertAt(start, INSERTED.at, INSERTED.value);
  const removed = removeAt(inserted.list, REMOVED_AT);
  return [
    `start: [${toValues(start).join(', ')}]  links: ${slots(start)}`,
    `insert ${INSERTED.value} at ${INSERTED.at}: ${inserted.hops} hops, ${inserted.writes} writes, new node in slot #${start.nodes.length}`,
    `  [${toValues(inserted.list).join(', ')}]  links: ${slots(inserted.list)}`,
    `remove at ${REMOVED_AT}: ${removed.hops} hops, ${removed.writes} write`,
    `  [${toValues(removed.list).join(', ')}]  links: ${slots(removed.list)}`,
  ].join('\n');
}
