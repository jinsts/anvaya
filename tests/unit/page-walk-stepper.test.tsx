import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import PageWalkStepper from '../../src/components/interactive/PageWalkStepper';

const status = () => screen.getByRole('status');
const next = () => screen.getByRole('button', { name: 'Read next level' });

it('walks four levels to a physical address', async () => {
  const user = userEvent.setup();
  render(<PageWalkStepper />);
  expect(status()).toHaveTextContent('CR3 holds the address of table L4');
  await user.click(next());
  expect(status()).toHaveTextContent(
    'Level 4: index 0 in table L4 → next table L3-low',
  );
  for (let i = 0; i < 3; i++) await user.click(next());
  expect(status()).toHaveTextContent('Walk finished');
  expect(status()).toHaveTextContent('Result: physical 0x1a3234.');
});

it('scores a prediction for a write to read-only code and resets', async () => {
  const user = userEvent.setup();
  render(<PageWalkStepper />);
  await user.selectOptions(
    screen.getByLabelText('Access to translate'),
    'write code at 0x401234',
  );
  await user.selectOptions(
    screen.getByLabelText('Predict: this access ends in…'),
    'a fault: access not allowed',
  );
  for (let i = 0; i < 4; i++) await user.click(next());
  expect(status()).toHaveTextContent('write to a read-only page');
  expect(status()).toHaveTextContent('Your prediction was correct.');
  await user.click(screen.getByRole('button', { name: 'Walk again' }));
  expect(status()).toHaveTextContent('Predict how this access ends');
});

it('stops a huge page after three levels', async () => {
  const user = userEvent.setup();
  render(<PageWalkStepper />);
  await user.selectOptions(
    screen.getByLabelText('Access to translate'),
    'read the huge page at 0x6abcde',
  );
  for (let i = 0; i < 3; i++) await user.click(next());
  expect(status()).toHaveTextContent('2 MiB frame 0x2400');
  expect(status()).toHaveTextContent('physical 0x24abcde');
});
