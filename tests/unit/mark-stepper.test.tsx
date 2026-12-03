import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import MarkStepper from '../../src/components/interactive/MarkStepper';

const status = () => screen.getByRole('status');
const next = () => screen.getByRole('button', { name: 'Next step' });

it('without the barrier, frees C although A points to it, and scores the prediction', async () => {
  const user = userEvent.setup();
  render(<MarkStepper />);
  await user.selectOptions(
    screen.getByLabelText('Predict: is C kept or freed?'),
    'freed',
  );
  for (let i = 0; i < 4; i++) await user.click(next());
  expect(status()).toHaveTextContent('C is freed while A still points to it.');
  expect(status()).toHaveTextContent('Your prediction was correct.');
});

it('with the barrier, shades C at the write and keeps it', async () => {
  const user = userEvent.setup();
  render(<MarkStepper />);
  await user.click(screen.getByLabelText('Write barrier on'));
  await user.click(next());
  await user.click(next());
  expect(status()).toHaveTextContent('barrier shades C grey');
  for (let i = 0; i < 3; i++) await user.click(next());
  expect(status()).toHaveTextContent('kept A, B, C; C is kept.');
  await user.click(screen.getByRole('button', { name: 'Run again' }));
  expect(status()).toHaveTextContent('Step 1 of 6 · barrier on');
});
