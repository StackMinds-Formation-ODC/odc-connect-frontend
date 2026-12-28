import { companyPhone, newCompany, unique } from './support/api';
import { DEFAULT_COMPANY_PASSWORD, PASSWORD } from './support/env';
import {
  PNG,
  answerModal,
  expect,
  loginAdmin,
  loginCompany,
  modal,
  test,
} from './support/fixtures';

test.describe('Comptes entreprise', () => {
  test('l’administrateur crée un compte, qui apparaît dans la liste', async ({ page }) => {
    await loginAdmin(page, '/admin/entreprises');
    const name = unique('Entreprise');
    const form = page.locator('.company-create form');

    await form.getByRole('button', { name: 'Créer le compte' }).click();
    await answerModal(page, 'obligatoires');

    await form.locator('input[formControlName=companyName]').fill(name);
    await form.locator('input[formControlName=phone]').fill(companyPhone());
    await form.getByRole('button', { name: 'Créer le compte' }).click();
    await answerModal(page, `Compte créé pour ${name}`);
    await expect(page.locator('tbody tr').filter({ hasText: name })).toContainText('Par défaut');

    await form.locator('input[formControlName=companyName]').fill(name.toUpperCase());
    await form.locator('input[formControlName=phone]').fill(companyPhone());
    await form.getByRole('button', { name: 'Créer le compte' }).click();
    await answerModal(page, 'porte déjà ce nom');
  });

  test('première connexion : le mot de passe par défaut doit être changé', async ({
    page,
    request,
  }) => {
    const company = await newCompany(request);
    await loginCompany(page, company.name, DEFAULT_COMPANY_PASSWORD);
    await expect(page).toHaveURL('/entreprise/nouveau-mot-de-passe');
    await page.goto('/entreprise');
    await expect(page).toHaveURL('/entreprise/nouveau-mot-de-passe');

    await page.locator('#current').fill(DEFAULT_COMPANY_PASSWORD);
    await page.locator('#password').fill(DEFAULT_COMPANY_PASSWORD);
    await page.locator('#confirmation').fill(DEFAULT_COMPANY_PASSWORD);
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(page, 'différent');

    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmation').fill(PASSWORD);
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(page, 'mot de passe a été changé');
    await expect(page).toHaveURL('/entreprise');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(company.name);
  });

  test('modifie son profil, son logo et son mot de passe', async ({ page, request }) => {
    const company = await newCompany(request);
    await loginCompany(page, company.name, DEFAULT_COMPANY_PASSWORD);
    await page.locator('#current').fill(DEFAULT_COMPANY_PASSWORD);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmation').fill(PASSWORD);
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(page, 'changé');

    const profile = page.locator('app-company-profile');
    await profile.locator('input[formControlName=sector]').fill('Télécommunications');
    await profile.locator('input[formControlName=website]').fill('https://example.invalid');
    await profile.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(page, 'profil a été enregistré');
    await expect(page.locator('.hero-contacts')).toContainText('Télécommunications');

    await profile.locator('input[type=file]').setInputFiles(PNG);
    await answerModal(page, 'logo a été enregistré');
    await expect(page.locator('.hero-logo img')).toBeVisible();
    await profile.getByRole('button', { name: 'Retirer' }).click();
    await answerModal(page, 'Retirer le logo', 'Retirer');
    await answerModal(page, 'logo a été retiré');
    await expect(page.locator('.hero-logo img')).toHaveCount(0);

    await profile.locator('summary').click();
    await profile.locator('input[formControlName=current]').fill('pas-le-bon-mot');
    await profile.locator('input[formControlName=password]').fill(`${PASSWORD}-2`);
    await profile.locator('input[formControlName=confirmation]').fill(`${PASSWORD}-2`);
    await profile.getByRole('button', { name: 'Changer mon mot de passe' }).click();
    await expect(modal(page)).toContainText('incorrect');
  });
});
