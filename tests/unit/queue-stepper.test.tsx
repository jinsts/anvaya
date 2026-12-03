import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import QueueStepper from '../../src/components/interactive/QueueStepper';

const status = () => screen.getByRole('status');
const next = () => screen.getByRole('button', { name: 'Next event' });

it('blocks a producer on a full queue and lets it in after a take', async () => {
  const user = userEvent.setup();
  render(<QueueStepper />);
  await user.click(next());
  await user.click(next());
  expect(status()).toHaveTextContent('P2 puts b: blocks.');
  await user.click(next());
  expect(status()).toHaveTextContent('C takes: completes C took a, P2 put b.');
});

it('scores the prediction at C2’s take and resets', async () => {
  const user = userEvent.setup();
  render(<QueueStepper />);
  await user.selectOptions(
    screen.getByLabelText('Predict: who is blocked right after C2 takes?'),
    'C2',
  );
  for (let i = 0; i < 5; i++) await user.click(next());
  expect(status()).toHaveTextContent('C2 takes: blocks.');
  expect(status()).toHaveTextContent('Your prediction was correct.');
  await user.click(next());
  expect(status()).toHaveTextContent('All events done');
  await user.click(screen.getByRole('button', { name: 'Run again' }));
  expect(status()).toHaveTextContent('Predict, then step.');
});
