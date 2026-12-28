import {
  activeCompany,
  adminToken,
  bearer,
  newOffer,
  newParticipant,
  publish,
} from './support/api';
import { API } from './support/env';
import { answerModal, expect, loginAdmin, loginParticipant, modal, test } from './support/fixtures';

/**
 * Manques constatés : chaque test décrit le comportement attendu et échoue aujourd'hui.
 * `test.fail` le signale sans casser la suite ; dès qu'un manque est comblé, Playwright le
 * fait savoir et la ligne `knownGap` du test est à retirer.
 * E2E_SHOW_GAPS=1 affiche le détail des échecs.
 */
const knownGap = (reason: string) => {
  if (!process.env['E2E_SHOW_GAPS']) test.fail(true, reason);
};

test.describe('Ce qui reste à faire', () => {
  test('le nouveau mot de passe d’un mot de passe oublié fonctionne', async ({ page, request }) => {
    knownGap('La récupération est simulée dans le navigateur : l’API garde l’ancien mot de passe');
    const participant = await newParticipant(request);
    await page.goto('/mot-de-passe-oublie');
    await page.locator('#identifier').fill(participant.phone);
    await page.getByRole('button', { name: 'Recevoir le code' }).click();
    const code = (await modal(page).innerText()).match(/\d{6}/)![0];
    await answerModal(page, code);
    await page.locator('#otpCode').fill(code);
    await page.getByRole('button', { name: 'Vérifier le code' }).click();
    await answerModal(page, 'Code vérifié');
    await page.locator('#newPassword').fill('nouveau-mot-de-passe-1');
    await page.locator('#confirmPassword').fill('nouveau-mot-de-passe-1');
    await page.getByRole('button', { name: 'Réinitialiser mon mot de passe' }).click();
    await answerModal(page, 'réinitialisé avec succès');

    const login = await request.post(`${API}/auth/login`, {
      data: { identifier: participant.phone, password: 'nouveau-mot-de-passe-1' },
    });
    expect(login.status()).toBe(200);
  });

  test('un participant postule à une offre', async ({ page, request }) => {
    knownGap('Le bouton « Postuler » n’a aucune action');
    const company = await activeCompany(request);
    const offer = await newOffer(request, company.token);
    await publish(request, offer.id);
    const participant = await newParticipant(request);
    await loginParticipant(page, participant.phone, participant.password);
    await expect(page).toHaveURL('/participant');
    await page.goto('/participant/offres');
    await page
      .locator('.offer-card')
      .filter({ hasText: offer.title })
      .getByRole('button', { name: 'Voir les détails' })
      .click();
    await page.getByRole('button', { name: 'Postuler à cette offre' }).click();
    await expect(modal(page)).toContainText(/candidature|profil/i, { timeout: 3000 });
  });

  for (const section of ['Participants', 'Candidatures']) {
    test(`administration : la rubrique « ${section} » a sa page`, async ({ page }) => {
      knownGap('Le lien ramène au tableau de bord');
      await loginAdmin(page);
      await page.locator('.sidebar-nav').getByRole('link', { name: section }).click();
      await expect(page).toHaveURL(`/admin/${section.toLowerCase()}`, { timeout: 3000 });
    });
  }

  test('administration : suspendre un participant depuis l’écran', async ({ page }) => {
    knownGap('L’API sait suspendre, aucun bouton ne le propose');
    await loginAdmin(page);
    const row = page.locator('tbody tr').filter({ hasText: 'Mariam Kaboré' });
    await expect(row).toBeVisible();
    await expect(row.getByRole('button', { name: 'Suspendre' })).toBeVisible({ timeout: 3000 });
  });

  test('la connexion se bloque après des essais répétés', async ({ request }) => {
    knownGap('Aucune limite d’essais sur /api/auth/login');
    const participant = await newParticipant(request);
    let status = 0;
    for (let attempt = 0; attempt < 10; attempt++) {
      const response = await request.post(`${API}/auth/login`, {
        data: { identifier: participant.phone, password: 'devine-123' },
      });
      status = response.status();
    }
    expect(status).toBe(429);
  });

  test('une adresse d’API inconnue répond 404', async ({ request }) => {
    knownGap('Répond 500 avec le détail technique de l’erreur');
    const response = await request.get(`${API}/inconnue`, {
      headers: bearer(await adminToken(request)),
    });
    expect(response.status()).toBe(404);
  });
});
