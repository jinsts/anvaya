import { expect, test } from '@playwright/test';
const subject = 'operating-systems-runtime-internals';
// Per-lesson checks for every lesson are in lessons.spec.ts; these are the
// keyboard tests for this subject's widgets.
test.use({ reducedMotion: 'reduce' });

test('the process stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/processes/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive process stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  // Astro visible hydration has completed when the island drops `ssr`.
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  const prediction = stepper.getByRole('combobox', {
    name: 'Predict: which process will init adopt?',
  });
  await prediction.focus();
  await prediction.selectOption('P5');
  await stepper.getByRole('button', { name: 'Next event' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('P1 forks P2');
  // Focus stays on the button, so Enter keeps stepping.
  for (let i = 0; i < 14; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('P5 is adopted by init');
  await expect(status).toContainText('Your prediction was correct.');
});

test('the scheduler stepper takes predictions and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/scheduling/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive scheduler stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  const prediction = stepper.getByRole('combobox', {
    name: 'Predict: who runs next?',
  });
  await prediction.focus();
  await prediction.selectOption('A');
  await stepper.getByRole('button', { name: 'Next decision' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('At 0 ms (start), A');
  await expect(status).toContainText('Your prediction was correct.');
  // Focus stays on the button, so Enter keeps stepping.
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(status).toContainText('At 6 ms (slice ended), C');
});

test('the page-walk stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/page-tables/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive page-walk stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  await stepper
    .getByRole('combobox', { name: 'Access to translate' })
    .selectOption({ label: 'read 0x500000' });
  const prediction = stepper.getByRole('combobox', {
    name: 'Predict: this access ends in…',
  });
  await prediction.focus();
  await prediction.selectOption('not-present');
  await stepper.getByRole('button', { name: 'Read next level' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('Level 4: index 0 in table L4');
  // Focus stays on the button, so Enter keeps stepping.
  for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('not present at level 1');
  await expect(status).toContainText('Your prediction was correct.');
});

test('the allocator stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/allocators/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive allocator stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  const prediction = stepper.getByRole('combobox', {
    name: 'Predict: after the last free, how many bytes does the allocator hold?',
  });
  await prediction.focus();
  await prediction.selectOption('0');
  await stepper.getByRole('button', { name: 'Next call' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('malloc A, 64 bytes: at 0x10000.');
  // Focus stays on the button, so Enter keeps stepping.
  for (let i = 0; i < 10; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('Program finished');
  await expect(status).toContainText('You predicted 0 bytes.');
});

test('the interleaving explorer schedules workers by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/race-conditions/`);
  const explorer = page.getByRole('region', {
    name: 'Interactive interleaving explorer',
  });
  await explorer.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: explorer }),
  ).not.toHaveAttribute('ssr', '');
  const status = explorer.getByRole('status');
  const a = explorer.getByRole('button', { name: 'Step worker A' });
  const b = explorer.getByRole('button', { name: 'Step worker B' });
  await a.focus();
  await page.keyboard.press('Enter');
  await b.focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('Schedule so far: AB');
  await a.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await b.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('the seat was sold twice');
});

test('the queue stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/condition-variables/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive queue stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  const prediction = stepper.getByRole('combobox', {
    name: 'Predict: who is blocked right after C2 takes?',
  });
  await prediction.focus();
  await prediction.selectOption('P');
  await stepper.getByRole('button', { name: 'Next' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('P takes the lock and checks');
  // Focus stays on the button, so Enter keeps stepping.
  await page.keyboard.press('Enter');
  await expect(status).toContainText('P puts a in the queue.');
  // The scrubber is a native range input: arrows move one step.
  await stepper.getByRole('slider', { name: 'Step' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(status).toContainText('P signals not_empty');
  await stepper.getByRole('button', { name: 'C2 takes' }).focus();
  await page.keyboard.press('Enter');
  await stepper.getByRole('button', { name: 'Next' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('You predicted P; asleep now: C2.');
});

test('the marking stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/gc-designs/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive marking stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  await stepper.getByRole('checkbox', { name: 'Write barrier on' }).focus();
  await page.keyboard.press('Space');
  await stepper
    .getByRole('combobox', { name: 'Predict: is C kept or freed?' })
    .selectOption('kept');
  await stepper.getByRole('button', { name: 'Next step' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('scan A: finds B');
  // Focus stays on the button, so Enter keeps stepping to the end.
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('C is kept.');
  await expect(status).toContainText('Your prediction was correct.');
});

test('the G-M-P stepper takes a prediction and steps by keyboard', async ({
  page,
}) => {
  await page.goto(`/learn/${subject}/go-scheduler/`);
  const stepper = page.getByRole('region', {
    name: 'Interactive G-M-P stepper',
  });
  await stepper.scrollIntoViewIfNeeded();
  await expect(
    page.locator('astro-island', { has: stepper }),
  ).not.toHaveAttribute('ssr', '');
  const status = stepper.getByRole('status');
  await stepper
    .getByRole('combobox', { name: 'Predict: which P runs g8?' })
    .selectOption('P3');
  await stepper.getByRole('button', { name: 'Next event' }).focus();
  await page.keyboard.press('Enter');
  await expect(status).toContainText('P0 runs g1 until 5');
  for (let i = 0; i < 10; i++) await page.keyboard.press('Enter');
  await expect(status).toContainText('You predicted P3.');
});
