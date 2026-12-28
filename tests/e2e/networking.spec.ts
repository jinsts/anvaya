import { expect, test } from '@playwright/test';
// Per-lesson checks for every lesson are in lessons.spec.ts; these are the
// keyboard tests for this subject's widgets.
test.use({ reducedMotion: 'reduce' });

test('the connection explorer opens and refuses by keyboard', async ({
  page,
}) => {
  await page.goto('/learn/computer-networking/tcp-connections/');
  const explorer = page.getByRole('region', {
    name: 'Interactive TCP connection',
  });
  await explorer.scrollIntoViewIfNeeded();
  // Astro visible hydration has completed when the island drops `ssr`.
  const island = page.locator('astro-island').filter({ has: explorer });
  await expect(island).not.toHaveAttribute('ssr', '');
  const status = explorer.getByRole('status');
  const press = async (name: string) => {
    await explorer.getByRole('button', { name, exact: true }).focus();
    await page.keyboard.press('Enter');
  };
  await press('client: Connect');
  await press('server: Deliver SYN');
  await press('client: Deliver SYN-ACK');
  await expect(status).toContainText('Client: ESTABLISHED');
  await expect(status).toContainText('Server: SYN-RECEIVED');
  await press('client: Abort');
  await press('server: Deliver ACK');
  await press('server: Deliver RST');
  await expect(status).toContainText('Client: CLOSED. Server: CLOSED.');
  // The last button is gone; the focus stays in the widget.
  await expect(explorer.locator('.operation-story')).toBeFocused();
  await press('Undo');
  await expect(status).toContainText('Server: ESTABLISHED');
});
