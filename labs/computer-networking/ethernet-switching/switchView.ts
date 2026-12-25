// Draws one step of the learning switch for the lesson's scenes: its table,
// its ports and what is plugged into each, one column per port.
import type { Block, Deck, Frame } from '../../../src/lib/scene';
import { LESSON_PORTS, nameOf, type Entry, type Step } from './model';

export interface Look {
  chapter: number;
  text: string;
  /** What is plugged into each port, in port order. */
  hosts: readonly string[];
  table: readonly Entry[];
  step?: Step;
  /** Where the frame is: at its arrival port, or already sent on. */
  at?: 'arrives' | 'leaves';
  /** The frame reaches nobody. */
  lost?: boolean;
  /** Tells apart frames that carry the same addresses. */
  id?: string;
  ask?: Frame['ask'];
}

const list = (ports: readonly number[]) =>
  ports.length ? ports.join(', ') : 'none';

export function view(look: Look): Frame {
  const { step, at, table } = look;
  const decks: Deck[] = [
    {
      id: 'table',
      x: 0,
      y: 0,
      cols: LESSON_PORTS,
      label: 'Table',
      tone: 'violet',
    },
    {
      id: 'ports',
      x: 0.8,
      y: 2.9,
      cols: LESSON_PORTS,
      names: Array.from({ length: LESSON_PORTS }, (_, i) => String(i + 1)),
      label: 'Ports',
      tone: 'teal',
    },
    {
      id: 'hosts',
      x: 1.6,
      y: 5.8,
      cols: LESSON_PORTS,
      names: look.hosts,
      label: 'Hosts',
      tone: 'blue',
    },
  ];
  const next = new Map<number, number>();
  const entries: Block[] = table.map((e) => {
    // Hosts that share a port are stacked.
    const z = next.get(e.port) ?? 0;
    next.set(e.port, z + 1);
    return {
      id: `entry ${nameOf(e.address)}`,
      deck: 'table',
      col: e.port - 1,
      z,
      label: nameOf(e.address),
      tone: 'violet',
      state:
        step && at === 'arrives' && e.address === step.frame.source
          ? 'active'
          : undefined,
    };
  });
  const sent = step && at === 'leaves' && step.out.length > 0;
  const places = !step ? [] : sent ? step.out : [step.frame.port];
  const to = step ? nameOf(step.frame.destination) : '';
  const frames: Block[] = places.map((port, i) => ({
    id: `frame ${look.id ?? step!.frame.at} ${i}`,
    deck: sent ? 'hosts' : 'ports',
    col: port - 1,
    label: to === 'everyone' ? 'all' : `→${to}`,
    tone: 'amber',
    state: look.lost ? 'muted' : 'active',
  }));
  return {
    chapter: look.chapter,
    text: look.text,
    decks,
    blocks: [...entries, ...frames],
    stats: {
      'sent out of': !step || at === 'arrives' ? '–' : list(step.out),
      'table entries': table.length,
    },
    ask: look.ask,
  };
}
