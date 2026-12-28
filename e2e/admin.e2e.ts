import { answerModal, expect, loginAdmin, test } from './support/fixtures';

test.describe('Administration des participants', () => {
  test('tableau de bord : pages de 20 et recherche', async ({ page }) => {
    await loginAdmin(page);
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(20);

    await page.locator('.next-page').click();
    await expect(page.getByText(/Page 2 sur/)).toBeVisible();

    await page.getByRole('searchbox', { name: 'Rechercher un participant' }).fill('Kaboré');
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText('Mariam');
  });

  test('modifie son compte depuis son nom en haut à droite', async ({ page }) => {
    await loginAdmin(page);
    await expect(page.locator('.sidebar')).not.toContainText('Administrateur');
    const me = page.locator('.topbar-user');
    await me.click();
    const account = page.getByRole('dialog', { name: 'Mon compte' });
    await expect(account.locator('[formControlName=email]')).not.toHaveValue('');
    await account.locator('[formControlName=firstName]').fill('Awa');
    await account.locator('[formControlName=lastName]').fill('Sana');
    await account.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(page, 'enregistrées');
    await account.getByRole('button', { name: 'Fermer' }).click();

    await page.reload();
    await expect(me).toContainText('Awa Sana');
  });

  test('révoque puis rétablit un accès', async ({ page }) => {
    await loginAdmin(page);
    await page.getByRole('searchbox', { name: 'Rechercher un participant' }).fill('Ousmane Diallo');
    const row = page.locator('tbody tr').filter({ hasText: 'Ousmane Diallo' });

    await row.getByRole('button', { name: 'Révoquer' }).click();
    await answerModal(page, "Révoquer l'accès", 'Révoquer');
    await answerModal(page, 'a été révoqué');

    await row.getByRole('button', { name: 'Rétablir' }).click();
    await answerModal(page, "Rétablir l'accès", 'Rétablir');
    await answerModal(page, 'a été rétabli');
    await expect(row.getByRole('button', { name: 'Révoquer' })).toBeVisible();
  });
});
