import { expect, test } from './support/fixtures';

test.describe('Pages publiques et accès', () => {
  test('l’accueil mène à l’inscription et à la connexion', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Vos compétences');

    await page.getByRole('link', { name: 'Créer un compte' }).click();
    await expect(page).toHaveURL('/inscription');

    await page.goto('/');
    await page.getByRole('link', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL('/connexion');
  });

  test('une adresse inconnue renvoie à l’accueil', async ({ page }) => {
    await page.goto('/nimporte-quoi');
    await expect(page).toHaveURL('/');
  });

  for (const [path, login] of [
    ['/participant', '/connexion'],
    ['/participant/offres', '/connexion'],
    ['/admin', '/admin/connexion'],
    ['/admin/entreprises', '/admin/connexion'],
    ['/admin/offres', '/admin/connexion'],
    ['/admin/statistiques', '/admin/connexion'],
    ['/admin/a-propos', '/admin/connexion'],
    ['/admin/candidatures', '/admin/connexion'],
    ['/entreprise', '/entreprise/connexion'],
    ['/inscription/profil', '/inscription'],
    ['/nouveau-mot-de-passe', '/mot-de-passe-oublie'],
  ]) {
    test(`${path} est protégée`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(login);
    });
  }
});
