import { expect, test } from '@playwright/test';

for (const path of ['/japonesapp', '/japonesapp/']) {
  test(`${path} opens the app and keeps a started test after reloading`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(path);
    await expect(page).toHaveURL(/\/japonesapp\/$/);
    await expect(page.locator('#home-title')).toBeVisible();
    await page.getByRole('link', { name: 'Practicar', exact: true }).click();
    await page.getByRole('button', { name: 'Palabras', exact: true }).click();
    await page.getByRole('button', { name: 'Empezar test', exact: true }).click();
    await expect(page.locator('#atlas-test-prompt')).toBeVisible();
    await page.getByRole('radio', { name: 'No sé' }).check();
    await page.getByRole('button', { name: 'Confirmar', exact: true }).click();
    await expect(page.getByText('2 de 10', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText('2 de 10', { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
