import { expect, test, type Page } from '@playwright/test';

// Loading, error, and empty-state rows have no checkbox and are not heroes.
function heroRows(page: Page) {
  return page.getByRole('row').filter({ has: page.getByRole('checkbox') });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(heroRows(page).first()).toBeVisible();
});

test('renders the hero table with at least one hero from the backend', async ({ page }) => {
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Name', exact: true })).toBeVisible();
  expect(await heroRows(page).count()).toBeGreaterThan(0);
  await expect(heroRows(page).first().getByRole('cell').nth(2)).not.toBeEmpty();
});

test('search filters visible hero rows and clearing it restores the table', async ({ page }) => {
  const rows = heroRows(page);
  const initialCount = await rows.count();
  expect(initialCount).toBeGreaterThan(1);

  const search = page.getByPlaceholder('Search heroes...', { exact: true });
  await search.fill('batman');

  await expect(rows).toHaveCount(1);
  await expect(rows.first().getByRole('cell').nth(2)).toHaveText('Batman');
  await expect(rows.first()).toBeVisible();

  await search.fill('');
  await expect(rows).toHaveCount(initialCount);
});

test('selecting two heroes opens comparison and shows both selected names', async ({ page }) => {
  const rows = heroRows(page);
  await expect(rows.nth(1)).toBeVisible();
  const names: string[] = [];
  const compare = page.getByRole('button', { name: 'Compare', exact: true });
  await expect(compare).toHaveCount(0);

  for (let index = 0; index < 2; index++) {
    const row = rows.nth(index);
    // Live DOM order: selection checkbox, ID, name, image, then powerstats.
    const name = (await row.getByRole('cell').nth(2).innerText()).trim();
    expect(name).not.toBe('');
    names.push(name);
    const checkbox = row.getByRole('checkbox');
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    if (index === 0) await expect(compare).toHaveCount(0);
  }
  expect(names[0]).not.toBe(names[1]);

  await expect(compare).toBeVisible();
  await compare.click();

  // Compare is a state-based view transition, not a separate URL route.
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Stat', exact: true })).toBeVisible();
  for (const name of names) {
    await expect(page.getByRole('columnheader', { name, exact: true })).toBeVisible();
  }
});
