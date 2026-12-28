import { Locator, Page } from '@playwright/test';
import { newParticipant } from './support/api';
import { APIRequestContext } from '@playwright/test';
import { PDF, PNG, answerModal, expect, loginParticipant, test } from './support/fixtures';

async function openProfile(page: Page, request: APIRequestContext) {
  const participant = await newParticipant(request);
  await loginParticipant(page, participant.phone, participant.password);
  await expect(page.locator('#profile .edit-profile-button')).toBeVisible();
  return participant;
}

const completion = async (page: Page) =>
  Number((await page.locator('.completion-header strong').innerText()).replace('%', ''));

const listOf = (page: Page, title: string): Locator =>
  page
    .locator('app-profile-list')
    .filter({ has: page.getByRole('heading', { level: 2, name: title }) });

test.describe('Profil du participant', () => {
  test('modifie ses informations, avec 3 centres d’intérêt au maximum', async ({
    page,
    request,
  }) => {
    await openProfile(page, request);
    const before = await completion(page);
    await page.locator('.edit-profile-button').click();

    await page.locator('#editJob').fill('Développeuse web');
    await page.locator('#editCity').fill('Bobo-Dioulasso');
    await page.locator('#editWhatsapp').fill('+226 70 11 22 33');
    await page.locator('#editGithub').fill('github.com/awa');
    await page.locator('#editBio').fill('Passionnée de code.');
    for (const interest of ['Sport', 'Lecture', 'Voyages']) {
      await page.getByRole('checkbox', { name: interest }).check();
    }
    await expect(page.getByRole('checkbox', { name: 'Cuisine' })).toBeDisabled();
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();

    await expect(page.locator('.profile-details')).toContainText('Bobo-Dioulasso');
    await expect(page.locator('.profile-details')).toContainText('Sport, Lecture, Voyages');
    await expect(page.locator('.profile-details')).toContainText('https://github.com/awa');
    expect(await completion(page)).toBeGreaterThan(before);

    await page.reload();
    await expect(page.locator('.profile-bio')).toContainText('Passionnée de code.');
  });

  test('refuse un prénom vide', async ({ page, request }) => {
    await openProfile(page, request);
    await page.locator('.edit-profile-button').click();
    await page.locator('#editFirstName').fill('');
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
    await answerModal(page, 'obligatoires');
  });

  test('envoie une photo et un CV, puis télécharge le CV', async ({ page, request }) => {
    await openProfile(page, request);
    const before = await completion(page);

    await page.locator('#editProfilePhoto').setInputFiles(PNG);
    await expect(page.locator('.profile-photo-display img')).toBeVisible();
    await page.locator('#editCv').setInputFiles(PDF);
    const button = page.getByRole('button', { name: 'Télécharger' });
    await expect(button).toBeVisible();
    expect(await completion(page)).toBeGreaterThan(before);

    const download = page.waitForEvent('download');
    await button.click();
    expect((await download).suggestedFilename()).toBe('cv.pdf');
  });

  test('refuse un CV qui n’est pas un PDF', async ({ page, request }) => {
    await openProfile(page, request);
    await page.locator('#editCv').setInputFiles(PNG);
    await answerModal(page, 'fichier PDF');
  });

  const lists = [
    {
      title: 'Compétences',
      id: 'skills',
      fields: { name: 'Angular', level: '2' },
      shown: 'Angular',
    },
    {
      title: 'Expériences',
      id: 'experiences',
      fields: { type: 'INTERNSHIP', title: 'Stage web', startDate: '2026-03' },
      shown: 'Stage web',
    },
    {
      title: 'Formations',
      id: 'formations',
      fields: { degree: 'Licence info', school: 'Université', startYear: '2023' },
      shown: 'Licence info',
    },
    { title: 'Projets', id: 'projects', fields: { name: 'Portfolio' }, shown: 'Portfolio' },
    {
      title: 'Langues',
      id: 'languages',
      fields: { name: 'Mooré', level: 'NATIVE' },
      shown: 'Mooré',
    },
  ];

  for (const list of lists) {
    test(`${list.title} : ajoute, modifie et retire`, async ({ page, request }) => {
      await openProfile(page, request);
      const section = listOf(page, list.title);
      await section.locator('.add-item').first().click();

      await section.getByRole('button', { name: 'Enregistrer' }).click();
      await answerModal(page, 'astérisque');

      for (const [name, value] of Object.entries(list.fields)) {
        const field = section.locator(`#${list.id}-${name}`);
        if ((await field.evaluate((node) => node.tagName)) === 'SELECT') {
          await field.selectOption(value);
        } else {
          await field.fill(value);
        }
      }
      await section.getByRole('button', { name: 'Enregistrer' }).click();
      await expect(section.locator('.profile-item')).toContainText(list.shown);

      await section.getByRole('button', { name: `Modifier ${list.shown}` }).click();
      await section.getByRole('button', { name: 'Enregistrer' }).click();
      await expect(section.locator('.profile-item')).toHaveCount(1);

      await section.getByRole('button', { name: `Retirer ${list.shown}` }).click();
      await answerModal(page, 'Retirer', 'Retirer');
      await expect(section.locator('.profile-item')).toHaveCount(0);
    });
  }
});
