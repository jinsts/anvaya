import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import InterleavingExplorer from '../../src/components/interactive/InterleavingExplorer';

const status = () => screen.getByRole('status');
const stepA = () => screen.getByRole('button', { name: 'Step worker A' });
const stepB = () => screen.getByRole('button', { name: 'Step worker B' });

it('lets the learner schedule an oversell', async () => {
  const user = userEvent.setup();
  render(<InterleavingExplorer />);
  // Both workers check before either acts.
  await user.click(stepA());
  await user.click(stepB());
  for (let i = 0; i < 4; i++) await user.click(stepA());
  for (let i = 0; i < 4; i++) await user.click(stepB());
  expect(status()).toHaveTextContent('Schedule ABAAAABBBB');
  expect(status()).toHaveTextContent('the seat was sold twice');
  expect(status()).toHaveTextContent('Outcomes found: 1 (');
  expect(status()).not.toHaveTextContent('every outcome');
});

it('blocks the other worker while one holds the lock', async () => {
  const user = userEvent.setup();
  render(<InterleavingExplorer />);
  await user.selectOptions(screen.getByLabelText('Program'), 'Locked');
  await user.click(stepA());
  expect(stepB()).toBeDisabled();
  expect(screen.getByText(/lock m held by worker A/)).toBeInTheDocument();
  for (let i = 0; i < 6; i++) await user.click(stepA());
  expect(stepB()).toBeEnabled();
  for (let i = 0; i < 4; i++) await user.click(stepB());
  expect(status()).toHaveTextContent('bookedA=1 bookedB=0 seats=0');
  expect(status()).toHaveTextContent('Outcomes found: 1 (');
});
