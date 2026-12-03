import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import HeapStepper from '../../src/components/interactive/HeapStepper';

const status = () => screen.getByRole('status');
const next = () => screen.getByRole('button', { name: 'Next call' });

it('reuses a freed slot and returns an emptied page', async () => {
  const user = userEvent.setup();
  render(<HeapStepper />);
  expect(status()).toHaveTextContent('No memory yet');
  for (let i = 0; i < 6; i++) await user.click(next());
  expect(status()).toHaveTextContent('malloc E, 60 bytes: at 0x10040.');
  await user.click(next());
  expect(status()).toHaveTextContent('free D. Held 4096 bytes for 172 live.');
});

it('scores the prediction at the end and resets', async () => {
  const user = userEvent.setup();
  render(<HeapStepper />);
  await user.selectOptions(
    screen.getByLabelText(
      'Predict: after the last free, how many bytes does the allocator hold?',
    ),
    '4096',
  );
  for (let i = 0; i < 11; i++) await user.click(next());
  expect(status()).toHaveTextContent('Program finished');
  expect(status()).toHaveTextContent('Held 4096 bytes for 60 live.');
  expect(status()).toHaveTextContent('Your prediction was correct.');
  await user.click(screen.getByRole('button', { name: 'Run again' }));
  expect(status()).toHaveTextContent('No memory yet');
});
