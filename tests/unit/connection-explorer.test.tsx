import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import ConnectionExplorer from '../../src/components/interactive/ConnectionExplorer';
import {
  BOTH_CLOSE,
  type Event,
} from '../../labs/computer-networking/tcp-connections/model';

const status = () => screen.getByRole('status');
const PRESS = {
  connect: 'Connect',
  close: 'Close',
  abort: 'Abort',
  receive: 'Deliver',
} as const;
const press = (user: ReturnType<typeof userEvent.setup>, [side, act]: Event) =>
  user.click(
    screen.getByRole('button', {
      name: new RegExp(`^${side}: ${PRESS[act as keyof typeof PRESS]}\\b`),
    }),
  );

it('reaches TIME-WAIT at both ends, undoes a step and resets', async () => {
  const user = userEvent.setup();
  render(<ConnectionExplorer />);
  expect(status()).toHaveTextContent('The server listens.');
  for (const event of BOTH_CLOSE.slice(1)) await press(user, event);
  expect(status()).toHaveTextContent('Both ends are in TIME-WAIT.');
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(status()).toHaveTextContent('Client: CLOSING. Server: TIME-WAIT.');
  expect(status()).not.toHaveTextContent('Both ends');
  await user.click(screen.getByRole('button', { name: 'Reset' }));
  expect(status()).toHaveTextContent('Event 0');
  expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

it('offers only what each state allows and names what is on its way', async () => {
  const user = userEvent.setup();
  render(<ConnectionExplorer />);
  const names = () =>
    screen
      .getAllByRole('button', { name: /^(client|server):/ })
      .map((b) => b.getAttribute('aria-label'));
  expect(names()).toEqual([
    'client: Listen',
    'client: Connect',
    'server: Close',
    'server: Abort',
  ]);
  await press(user, ['client', 'connect']);
  expect(status()).toHaveTextContent('The client connects and sends SYN.');
  expect(names()).toContain('server: Deliver SYN');
  await user.click(screen.getByRole('button', { name: 'server: Lose SYN' }));
  expect(status()).toHaveTextContent('The server never gets the SYN.');
  // The pressed button is gone, so the focus moves to the story.
  expect(status().parentElement).toHaveFocus();
  await user.click(
    screen.getByRole('button', { name: 'client: Timer: repeat' }),
  );
  expect(status()).toHaveTextContent('repeats its last segment and sends SYN');
});
