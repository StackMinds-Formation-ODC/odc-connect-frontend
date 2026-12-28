import { answerModal, expect, loginAdmin, modal, test } from './support/fixtures';

test.describe('Administration des participants', () => {
  test('tableau de bord : recherche et filtre par statut', async ({ page }) => {
    await loginAdmin(page);
    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible();

    await page.getByRole('searchbox', { name: 'Rechercher un participant' }).fill('Kaboré');
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText('Mariam');
    await page.getByRole('searchbox', { name: 'Rechercher un participant' }).fill('');

    await page.getByRole('combobox', { name: 'Filtrer par statut' }).selectOption('suspended');
    await expect(rows.filter({ hasText: 'Sandrine' })).toHaveCount(1);
    await expect(rows.filter({ hasText: 'Mariam' })).toHaveCount(0);
  });

  test('valide un compte en attente', async ({ page }) => {
    await loginAdmin(page);
    const row = page.locator('tbody tr').filter({ hasText: 'Ousmane Diallo' });
    await row.getByRole('button', { name: 'Valider' }).click();
    await answerModal(page, 'valider le compte', 'Valider');
    await answerModal(page, 'a été validé');
    await expect(row.locator('.status')).toHaveText('Validé');
  });

  test('refuse un compte avec un motif obligatoire', async ({ page }) => {
    await loginAdmin(page);
    const row = page.locator('tbody tr').filter({ hasText: 'Nafissatou Tapsoba' });
    await row.getByRole('button', { name: 'Refuser' }).click();
    await expect(modal(page).getByRole('button', { name: 'Refuser' })).toBeDisabled();
    await modal(page).locator('textarea').fill('Dossier incomplet');
    await modal(page).getByRole('button', { name: 'Refuser' }).click();
    await answerModal(page, 'a été refusée');
    await expect(row.locator('.status')).toHaveText('Refusé');
  });
});
