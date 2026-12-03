import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import GmpStepper from '../../src/components/interactive/GmpStepper';

const status = () => screen.getByRole('status');
const next = () => screen.getByRole('button', { name: 'Next event' });

it('shows P1 stealing half of P0’s queue', async () => {
  const user = userEvent.setup();
  render(<GmpStepper />);
  await user.click(next());
  await user.click(next());
  expect(status()).toHaveTextContent('P1 steals g2, g3, g4, g5 from P0');
});

it('scores the prediction at the end and resets', async () => {
  const user = userEvent.setup();
  render(<GmpStepper />);
  await user.selectOptions(
    screen.getByLabelText('Predict: which P runs g8?'),
    'P0',
  );
  for (let i = 0; i < 11; i++) await user.click(next());
  expect(status()).toHaveTextContent('All done at time 10; g8 ran on P0.');
  expect(status()).toHaveTextContent('Your prediction was correct.');
  await user.click(screen.getByRole('button', { name: 'Run again' }));
  expect(status()).toHaveTextContent('Predict, then step.');
});
