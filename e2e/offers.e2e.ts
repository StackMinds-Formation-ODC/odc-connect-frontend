import {
  activeCompany,
  bearer,
  adminToken,
  isoDay,
  newOffer,
  newParticipant,
  publish,
  unique,
} from './support/api';
import { API, DEFAULT_COMPANY_PASSWORD, PASSWORD } from './support/env';
import {
  PNG,
  answerModal,
  expect,
  loginAdmin,
  loginCompany,
  loginParticipant,
  test,
} from './support/fixtures';

test.describe('Offres : dépôt, validation, consultation', () => {
  test('parcours complet entre l’entreprise, l’administrateur et le participant', async ({
    page,
    request,
    otherPage,
  }) => {
    const company = await activeCompany(request);
    const participant = await newParticipant(request);
    const title = unique('Développeur Angular');

    // Entreprise : dépôt
    await loginCompany(page, company.name, company.password);
    await page.getByRole('button', { name: 'Déposer une offre' }).click();
    const form = page.locator('.offer-form');
    await form.getByRole('button', { name: 'Envoyer pour validation' }).click();
    await answerModal(page, 'le titre, la ville, la date limite, la description');

    await form.locator('input[formControlName=title]').fill(title);
    await form.locator('input[formControlName=city]').fill('Ouagadougou');
    await form.locator('input[formControlName=deadline]').fill(isoDay(30));
    await form.locator('textarea').fill('Développer des interfaces.');
    await form.getByRole('button', { name: 'Envoyer pour validation' }).click();
    await answerModal(page, 'au moins une compétence');
    await form.getByRole('checkbox', { name: 'Angular' }).check();
    await form.getByRole('checkbox', { name: 'TypeScript' }).check();
    await form.locator('input[type=file]').setInputFiles(PNG);
    await form.getByRole('button', { name: 'Envoyer pour validation' }).click();
    await answerModal(page, 'pour validation');
    const mine = page.locator('article.offer').filter({ hasText: title });
    await expect(mine.locator('.badge')).toContainText(/attente/i);

    // Participant : invisible avant validation
    const viewer = await otherPage();
    await loginParticipant(viewer, participant.phone, participant.password);
    await expect(viewer).toHaveURL('/participant');
    await viewer.goto('/participant/offres');
    await expect(viewer.getByRole('heading', { name: 'Offres disponibles' }).first()).toBeVisible();
    await expect(viewer.locator('.offer-card').filter({ hasText: title })).toHaveCount(0);

    // Administrateur : publication
    const admin = await otherPage();
    await loginAdmin(admin, '/admin/offres');
    const pending = admin.locator('.moderation').filter({ hasText: title });
    await expect(pending).toContainText('Angular, TypeScript');
    await pending.getByRole('button', { name: 'Détail' }).click();
    const detail = admin.getByRole('dialog');
    await expect(detail).toContainText('Développer des interfaces.');
    await detail.getByRole('button', { name: 'Fermer' }).click();
    await expect(detail).toHaveCount(0);
    await pending.getByRole('button', { name: 'Publier' }).click();
    await answerModal(admin, title, 'Publier');
    // La liste montre toutes les offres par défaut : l'offre reste, avec son nouveau statut.
    await expect(admin.getByRole('combobox', { name: 'Filtrer par statut' })).toHaveValue('all');
    await expect(pending.locator('.status')).toHaveText('Publiée');

    // Administrateur : retrait, puis nouvelle publication
    await pending.getByRole('button', { name: 'Annuler la publication' }).click();
    await answerModal(admin, title, 'Retirer');
    await expect(pending.locator('.status')).toContainText(/attente/i);
    await viewer.reload();
    await expect(viewer.locator('.offer-card').filter({ hasText: title })).toHaveCount(0);
    await pending.getByRole('button', { name: 'Publier' }).click();
    await answerModal(admin, title, 'Publier');
    await expect(pending.locator('.status')).toHaveText('Publiée');

    // Participant : recherche, filtre, détails
    await viewer.reload();
    const card = viewer.locator('.offer-card').filter({ hasText: title });
    await expect(card).toContainText(company.name);
    const search = viewer.getByRole('searchbox', { name: 'Rechercher une offre' });
    await search.fill('TypeScript');
    await expect(card).toBeVisible();
    await search.fill('introuvable-xyz');
    await expect(viewer.locator('#noOffersMessage')).toBeVisible();
    await search.fill('');
    await viewer.getByRole('combobox', { name: 'Filtrer par type' }).selectOption('STAGE');
    await expect(card).toHaveCount(0);
    await viewer.getByRole('combobox', { name: 'Filtrer par type' }).selectOption('CDI');
    await card.getByRole('button', { name: 'Voir les détails' }).click();
    await expect(viewer.getByRole('dialog')).toContainText('Développer des interfaces.');
    await viewer.keyboard.press('Escape');
    await expect(viewer.locator('.offer-modal')).toHaveCount(0);

    // Entreprise : une modification renvoie en validation
    await page.reload();
    await expect(mine.locator('.badge')).toContainText(/publiée/i);
    await mine.getByRole('button', { name: 'Modifier' }).click();
    await expect(form.getByRole('checkbox', { name: 'Angular' })).toBeChecked();
    await form.locator('input[formControlName=city]').fill('Koudougou');
    await form.getByRole('button', { name: 'Envoyer pour validation' }).click();
    await answerModal(page, 'pour validation');
    await expect(mine.locator('.badge')).toContainText(/attente/i);
    await viewer.reload();
    await expect(card).toHaveCount(0);

    // Administrateur : refus motivé
    await admin.reload();
    await pending.getByRole('button', { name: 'Refuser' }).click();
    const reject = admin.locator('app-dialog-host dialog');
    await expect(reject.getByRole('button', { name: 'Refuser' })).toBeDisabled();
    await reject.locator('textarea').fill('Salaire non précisé');
    await reject.getByRole('button', { name: 'Refuser' }).click();
    await expect(pending.locator('.status')).toContainText(/refusée/i);

    // Entreprise : lit le motif, puis supprime
    await page.reload();
    await expect(mine.locator('.refusal')).toContainText('Salaire non précisé');
    await mine.getByRole('button', { name: 'Supprimer' }).click();
    await answerModal(page, 'Supprimer', 'Annuler');
    await expect(mine).toHaveCount(1);
    await mine.getByRole('button', { name: 'Supprimer' }).click();
    await answerModal(page, 'Supprimer', 'Supprimer');
    await expect(mine).toHaveCount(0);
  });

  test('pas plus de 10 compétences par offre', async ({ page, request }) => {
    const company = await activeCompany(request);
    await loginCompany(page, company.name, company.password);
    await page.getByRole('button', { name: 'Déposer une offre' }).click();
    const boxes = page.locator('.skill-option input');
    for (let index = 0; index < 10; index++) await boxes.nth(index).check();
    await expect(boxes.nth(10)).toBeDisabled();
    await expect(page.locator('.skill-picker legend')).toContainText('10 sur 10');
  });

  test('le freelance est réservé à Orange Digital Center', async ({ page, request, otherPage }) => {
    const company = await activeCompany(request);
    await loginCompany(page, company.name, company.password);
    await page.getByRole('button', { name: 'Déposer une offre' }).click();
    const types = 'select[formControlName=type] option';
    await expect(page.locator(types).filter({ hasText: 'CDI' })).toHaveCount(1);
    await expect(page.locator(types).filter({ hasText: 'Freelance' })).toHaveCount(0);

    const odc = await otherPage();
    await loginCompany(odc, 'Orange Digital Center', DEFAULT_COMPANY_PASSWORD);
    await odc.locator('#current').fill(DEFAULT_COMPANY_PASSWORD);
    await odc.locator('#password').fill(PASSWORD);
    await odc.locator('#confirmation').fill(PASSWORD);
    await odc.getByRole('button', { name: 'Enregistrer' }).click();
    await answerModal(odc, 'changé');
    await odc.getByRole('button', { name: 'Déposer une offre' }).click();
    await expect(odc.locator(types).filter({ hasText: 'Freelance' })).toHaveCount(1);
  });

  test('une entreprise suspendue perd l’accès et ses offres disparaissent', async ({
    page,
    request,
  }) => {
    const company = await activeCompany(request);
    const offer = await newOffer(request, company.token);
    await publish(request, offer.id);
    const participant = await newParticipant(request);
    await loginParticipant(page, participant.phone, participant.password);
    await expect(page).toHaveURL('/participant');
    await page.goto('/participant/offres');
    const card = page.locator('.offer-card').filter({ hasText: offer.title });
    await expect(card).toBeVisible();

    const response = await request.patch(`${API}/admins/users/${company.id}/status`, {
      headers: bearer(await adminToken(request)),
      data: { status: 'SUSPENDED' },
    });
    expect(response.ok()).toBe(true);

    await page.reload();
    await expect(page.getByRole('searchbox', { name: 'Rechercher une offre' })).toBeVisible();
    await expect(card).toHaveCount(0);
    await loginCompany(page, company.name, company.password);
    await answerModal(page, 'suspendu');
  });
});
