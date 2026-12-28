import { activeCompany, newParticipant } from './support/api';
import { ADMIN, SEED_PASSWORD } from './support/env';
import {
  answerModal,
  expect,
  loginAdmin,
  loginCompany,
  loginParticipant,
  test,
} from './support/fixtures';

test.describe('Connexion', () => {
  test('participant : mauvais mot de passe, connexion, puis déconnexion confirmée', async ({
    page,
    request,
  }) => {
    const participant = await newParticipant(request);
    await loginParticipant(page, participant.phone, 'mauvais-mot-de-passe');
    await answerModal(page, 'incorrect');

    await loginParticipant(page, participant.phone, participant.password);
    await expect(page).toHaveURL('/participant');

    await page.getByRole('button', { name: 'Déconnexion' }).click();
    await answerModal(page, 'vous déconnecter', 'Annuler');
    await expect(page).toHaveURL('/participant');
    await page.getByRole('button', { name: 'Déconnexion' }).click();
    await answerModal(page, 'vous déconnecter', 'Se déconnecter');
    await expect(page).toHaveURL('/connexion');
    await page.goto('/participant');
    await expect(page).toHaveURL('/connexion');
  });

  test('« Se souvenir de moi » garde la session dans un nouvel onglet', async ({
    page,
    context,
    request,
  }) => {
    const participant = await newParticipant(request);
    await page.goto('/connexion');
    await page.locator('#phone').fill(participant.phone);
    await page.locator('#password').fill(participant.password);
    await page.locator('input[formControlName=remember]').check();
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL('/participant');

    const tab = await context.newPage();
    await tab.goto('/participant');
    await expect(tab).toHaveURL('/participant');
  });

  for (const [phone, message] of [
    ['65624544', 'en attente'], // participant15
    ['05072740', 'refusé'], // participant21
    ['65924417', 'suspendu'], // participant24
  ]) {
    test(`un compte ${message} ne se connecte pas`, async ({ page }) => {
      await loginParticipant(page, phone, SEED_PASSWORD);
      await answerModal(page, message);
      await expect(page).toHaveURL('/connexion');
    });
  }

  test('une entreprise ne passe pas par la page participant', async ({ page, request }) => {
    const company = await activeCompany(request);
    await loginParticipant(page, company.phone, company.password);
    await answerModal(page, 'Espace entreprise');
    await expect(page).toHaveURL('/connexion');
  });

  test('entreprise : par nom ou par e-mail', async ({ page, request }) => {
    const company = await activeCompany(request);
    for (const identifier of [company.name, company.email]) {
      await loginCompany(page, identifier, company.password);
      await expect(page).toHaveURL('/entreprise');
      await page.getByRole('link', { name: 'Déconnexion' }).click();
      await expect(page).toHaveURL('/entreprise/connexion');
    }
  });

  test('administrateur : mauvais mot de passe puis connexion et déconnexion', async ({ page }) => {
    await page.goto('/admin/connexion');
    await page.locator('#email').fill(ADMIN.email);
    await page.locator('#password').fill('faux-mot-de-passe');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await answerModal(page, 'incorrect');

    await loginAdmin(page);
    await page.getByRole('link', { name: 'Déconnexion' }).click();
    await page.goto('/admin');
    await expect(page).toHaveURL('/admin/connexion');
  });

  test('un jeton refusé par l’API renvoie à la connexion', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() =>
      sessionStorage.setItem(
        'odcSession',
        JSON.stringify({ token: 'perime', role: 'ADMIN', expiresAt: Date.now() + 3_600_000 }),
      ),
    );
    await page.goto('/admin');
    await expect(page).toHaveURL('/admin/connexion');
  });
});
