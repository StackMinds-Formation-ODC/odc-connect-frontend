import { Page } from '@playwright/test';
import { newParticipant } from './support/api';
import { PASSWORD } from './support/env';
import { answerModal, expect, test } from './support/fixtures';
import { freePhone } from './support/vivier';

async function askCode(page: Page, phone: string): Promise<string | undefined> {
  await page.goto('/inscription');
  await page.locator('#phone').fill(phone);
  const response = page.waitForResponse('**/api/registrations/otp');
  await page.getByRole('button', { name: 'Recevoir le code' }).click();
  const sent = await response;
  // Un refus n'a pas de code à lire.
  return sent.ok() ? (await sent.json()).demoCode : undefined;
}

test.describe('Inscription d’un participant', () => {
  test('refuse un numéro mal formé', async ({ page }) => {
    await page.goto('/inscription');
    await page.locator('#phone').fill('12ab');
    await page.getByRole('button', { name: 'Recevoir le code' }).click();
    await answerModal(page, 'numéro de téléphone valide');
  });

  test('refuse un numéro absent du vivier', async ({ page }) => {
    await askCode(page, '99000000');
    await answerModal(page, 'vivier');
    await expect(page.locator('#otpCode')).toHaveCount(0);
  });

  test('parcours complet : numéro, code, profil, puis connexion', async ({ page }) => {
    const phone = freePhone();
    const code = await askCode(page, phone);

    await page.locator('#otpCode').fill(code === '000000' ? '111111' : '000000');
    await page.getByRole('button', { name: 'Vérifier mon numéro' }).click();
    await answerModal(page, /incorrect/i);

    await page.locator('#otpCode').fill(code!);
    await page.getByRole('button', { name: 'Vérifier mon numéro' }).click();
    await expect(page).toHaveURL('/inscription/profil');

    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await answerModal(page, 'champs obligatoires');

    await page.locator('#firstName').fill('Mariam');
    await page.locator('#lastName').fill('Zida');
    await page.locator('#email').fill(`mariam.${phone}@example.invalid`);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmPassword').fill('different-123');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await answerModal(page, 'ne correspondent pas');

    await page.locator('#confirmPassword').fill(PASSWORD);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await expect(page.getByRole('heading', { name: 'Inscription confirmée !' })).toBeVisible();

    await page.getByRole('link', { name: 'Se connecter' }).click();
    await page.locator('#phone').fill(phone);
    await page.locator('#password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL('/participant');
    await expect(page.locator('.sidebar-user')).toContainText('Mariam Zida');
  });

  test('un numéro déjà inscrit ne crée pas un second compte', async ({ page, request }) => {
    const { phone } = await newParticipant(request);
    await askCode(page, phone);
    await answerModal(page, /déjà|compte/i);
    await expect(page.locator('#otpCode')).toHaveCount(0);
  });
});
