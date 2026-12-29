import { APIRequestContext, Page } from '@playwright/test';
import {
  Participant,
  activeCompany,
  bearer,
  newOffer,
  newParticipant,
  publish,
  token,
} from './support/api';
import { API } from './support/env';
import {
  PDF,
  answerModal,
  expect,
  loginCompany,
  loginParticipant,
  modal,
  test,
} from './support/fixtures';

/** Complète le profil au-delà des 50 % exigés, avec un CV et une compétence. */
async function completeProfile(request: APIRequestContext, participant: Participant) {
  const headers = bearer(await token(request, participant.phone, participant.password));
  const profile = await request.put(`${API}/participants/me`, {
    headers,
    data: {
      firstName: participant.firstName,
      lastName: participant.lastName,
      email: participant.email,
      job: 'Développeuse web',
      city: 'Bobo-Dioulasso',
      bio: 'Formée à Orange Digital Center.',
      whatsappPhone: participant.phone,
      githubUrl: 'https://github.com/exemple',
    },
  });
  expect(profile.ok()).toBe(true);
  const cv = await request.put(`${API}/participants/me/cv`, {
    headers,
    multipart: { file: PDF },
  });
  expect(cv.ok()).toBe(true);
  const skill = await request.post(`${API}/participants/me/skills`, {
    headers,
    data: { name: 'Java', level: 2 },
  });
  expect(skill.ok()).toBe(true);
}

async function openOffer(page: Page, title: string) {
  await page.goto('/participant/offres');
  await page
    .locator('.offer-card')
    .filter({ hasText: title })
    .getByRole('button', { name: 'Voir les détails' })
    .click();
}

test.describe('Candidatures', () => {
  test('postuler, consulter le profil, répondre', async ({ page, request, otherPage }) => {
    const company = await activeCompany(request);
    const offer = await newOffer(request, company.token);
    await publish(request, offer.id);
    const participant = await newParticipant(request);

    // Participant : bloqué sous les 50 %
    await loginParticipant(page, participant.phone, participant.password);
    await expect(page).toHaveURL('/participant');
    await openOffer(page, offer.title);
    await page.getByRole('button', { name: 'Postuler à cette offre' }).click();
    await answerModal(page, 'à 50 % minimum');
    await expect(page.locator('.offer-modal')).toBeVisible();

    // Profil complété : la candidature part
    await completeProfile(request, participant);
    await page.reload();
    await openOffer(page, offer.title);
    await page.getByLabel('Lettre de motivation').fill('Je suis motivée par ce poste.');
    await page.getByRole('button', { name: 'Postuler à cette offre' }).click();
    await answerModal(page, 'transmise');
    await expect(page.locator('.offer-modal')).toContainText(/Candidature envoyée le .* Envoyée/);
    await page.locator('.offer-modal-close').click();
    await expect(page.locator('.offer-card').filter({ hasText: offer.title })).toContainText(
      'Candidature envoyée',
    );
    await page.goto('/participant/candidatures');
    const mine = page.locator('.applications li').filter({ hasText: offer.title });
    await expect(mine).toContainText(company.name);
    await expect(mine.locator('.status')).toHaveText('Envoyée');
    await page.goto('/participant');
    await expect(page.locator('.stat-card').filter({ hasText: 'Mes candidatures' })).toContainText(
      '1',
    );

    // Entreprise : la reçoit et ouvre le profil
    const recruiter = await otherPage();
    await loginCompany(recruiter, company.name, company.password);
    const section = recruiter.locator('app-company-applications');
    await expect(section).toContainText('Candidatures reçues (1)');
    await expect(section).toContainText(offer.title);
    const row = section.locator('li').filter({ hasText: participant.lastName });
    await expect(row.locator('.badge')).toHaveText('Envoyée');
    await row.getByRole('link', { name: 'Voir le profil' }).click();
    const profile = recruiter.locator('app-candidate-page main');
    const status = profile.locator('.identity .badge');
    await expect(recruiter).toHaveURL(/\/entreprise\/candidatures\/\d+$/);
    await expect(profile).toContainText('Je suis motivée par ce poste.');
    await expect(profile).toContainText(participant.email);
    await expect(profile).toContainText(participant.phone);
    await expect(profile).toContainText('Java');
    await expect(status).toHaveText('Consultée');
    const download = recruiter.waitForEvent('download');
    await profile.getByRole('link', { name: 'Télécharger' }).click();
    expect((await download).suggestedFilename()).toBe(`CV Awa ${participant.lastName}.pdf`);

    // Décision, avec confirmation
    await profile.getByRole('button', { name: 'Présélectionner' }).click();
    await expect(status).toHaveText('Présélectionnée');
    await profile.getByRole('button', { name: 'Accepter' }).click();
    await answerModal(recruiter, 'Accepter la candidature', 'Annuler');
    await expect(status).toHaveText('Présélectionnée');
    await profile.getByRole('button', { name: 'Accepter' }).click();
    await answerModal(recruiter, 'Accepter la candidature', 'Accepter');
    await expect(status).toHaveText('Acceptée');
    await profile.getByRole('link', { name: 'Retour à mon espace' }).click();
    await expect(row.locator('.badge')).toHaveText('Acceptée');

    // L'offre qui a une candidature ne se supprime plus
    const card = recruiter.locator('article.offer').filter({ hasText: offer.title });
    await card.getByRole('button', { name: 'Supprimer' }).click();
    await answerModal(recruiter, 'Supprimer', 'Supprimer');
    await expect(modal(recruiter)).toContainText('a reçu des candidatures');

    // Participant : voit la réponse
    await page.goto('/participant/candidatures');
    await expect(mine.locator('.status')).toHaveText('Acceptée');
  });

  test('une entreprise ne voit que les profils de ses candidats', async ({ request }) => {
    const [applied, other] = [await activeCompany(request), await activeCompany(request)];
    const offer = await newOffer(request, applied.token);
    await publish(request, offer.id);
    const participant = await newParticipant(request);
    await completeProfile(request, participant);
    const session = bearer(await token(request, participant.phone, participant.password));
    const sent = await request.post(`${API}/participants/me/applications`, {
      headers: session,
      data: { offerId: offer.id },
    });
    expect(sent.status()).toBe(201);
    const { id } = await sent.json();

    const received = `${API}/recruiters/me/applications`;
    const list = await request.get(received, { headers: bearer(other.token) });
    expect((await list.json()).content).toEqual([]);
    for (const path of [`/${id}`, `/${id}/cv`, `/${id}/photo`]) {
      const response = await request.get(received + path, { headers: bearer(other.token) });
      expect(response.status(), path).toBe(404);
    }
    const decision = await request.patch(`${received}/${id}/status`, {
      headers: bearer(other.token),
      data: { status: 'REJECTED' },
    });
    expect(decision.status()).toBe(404);
    expect((await request.get(received, { headers: session })).status()).toBe(403);
  });
});
