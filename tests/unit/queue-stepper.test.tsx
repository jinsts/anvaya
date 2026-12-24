import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import QueueStepper from '../../src/components/interactive/QueueStepper';
import { STEP_MS } from '../../src/components/interactive/StepPlayer';

const source = readFileSync(
  'labs/operating-systems-runtime-internals/condition-variables/buffer.c',
  'utf8',
);
const status = () => screen.getByRole('status');
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const scene = () => screen.getByRole('img');
const currentLine = () =>
  document.querySelector('.queue-listings .shown [aria-current]');

afterEach(() => vi.useRealTimers());

it('moves the picture, the code line and the text together', async () => {
  const user = userEvent.setup();
  render(<QueueStepper source={source} />);
  expect(currentLine()).toBeNull();
  await user.click(button(/P2 puts b/));
  expect(status()).toHaveTextContent('the queue is full, so it must wait');
  expect(currentLine()).toHaveTextContent('while (count == CAPACITY)');
  expect(scene()).toHaveAccessibleName(/Lock held by P2\. Queue: a\./);
  await user.click(button('Next'));
  expect(status()).toHaveTextContent('P2 waits on not_full');
  expect(currentLine()).toHaveTextContent('pthread_cond_wait(&not_full');
  expect(scene()).toHaveAccessibleName(/nobody.*Asleep on not_full: P2/);
  await user.click(button('Back'));
  expect(status()).toHaveTextContent('so it must wait');
});

it('finds a buffer.c line for every step', async () => {
  const user = userEvent.setup();
  render(<QueueStepper source={source} />);
  const slider = screen.getByRole('slider', { name: 'Step' });
  const last = Number(slider.getAttribute('max'));
  for (let i = 0; i < last; i++) {
    await user.click(button('Next'));
    expect(currentLine()).not.toBeNull();
  }
  expect(status()).toHaveTextContent('All events are done.');
  // Next stays focusable at the end and does nothing.
  await user.click(button('Next'));
  expect(slider).toHaveValue(String(last));
});

it('scores the prediction once C2 is asleep, and resets', async () => {
  const user = userEvent.setup();
  render(<QueueStepper source={source} />);
  await user.selectOptions(
    screen.getByLabelText('Predict: who is blocked right after C2 takes?'),
    'C2',
  );
  await user.click(button(/C2 takes/));
  expect(status()).not.toHaveTextContent('prediction');
  await user.click(button('Next'));
  expect(status()).toHaveTextContent('Your prediction was correct.');
  await user.click(button('Reset'));
  expect(status()).toHaveTextContent('Before the first event');
  expect(screen.getByRole('combobox')).toHaveValue('');
});

it('plays quietly, stops for the prediction, and stops when moved', () => {
  vi.useFakeTimers();
  render(<QueueStepper source={source} />);
  const tick = () => act(() => void vi.advanceTimersByTime(STEP_MS));
  fireEvent.click(button('Play'));
  expect(status()).toHaveAttribute('aria-live', 'off');
  tick();
  expect(status()).toHaveTextContent('P takes the lock');
  for (let i = 0; i < 40; i++) tick();
  expect(status()).toHaveTextContent('Event 4 of 6');
  expect(status()).toHaveAttribute('aria-live', 'polite');
  fireEvent.click(button('Play'));
  tick();
  expect(status()).toHaveTextContent('Event 5 of 6');
  fireEvent.click(button('Back'));
  expect(button('Play')).toBeInTheDocument();
  tick();
  expect(status()).toHaveTextContent('Event 4 of 6');
});
