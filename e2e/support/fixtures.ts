import { BrowserContext, Page, expect, test as base } from '@playwright/test';
import { ADMIN, DEV_API_ORIGIN, E2E_API_ORIGIN, FRONT_URL } from './env';

/** Aucune requête du navigateur ne doit atteindre le backend de développement. */
async function redirectApi(context: BrowserContext): Promise<void> {
  await context.route(`${DEV_API_ORIGIN}/**`, (route) =>
    route.continue({ url: route.request().url().replace(DEV_API_ORIGIN, E2E_API_ORIGIN) }),
  );
}

export const test = base.extend<{ otherPage: () => Promise<Page> }>({
  context: async ({ context }, use) => {
    await redirectApi(context);
    await use(context);
  },
  /** Second utilisateur, avec sa propre session. */
  otherPage: async ({ browser }, use) => {
    const contexts: BrowserContext[] = [];
    await use(async () => {
      const context = await browser.newContext({ baseURL: FRONT_URL, locale: 'fr-FR' });
      contexts.push(context);
      await redirectApi(context);
      return context.newPage();
    });
    for (const context of contexts) await context.close();
  },
});

export { expect };

export const modal = (page: Page) => page.locator('app-dialog-host dialog');

/** Lit la modale attendue puis la ferme par le bouton demandé. */
export async function answerModal(page: Page, text: string | RegExp, button = 'OK'): Promise<void> {
  await expect(modal(page)).toContainText(text);
  await modal(page).getByRole('button', { name: button, exact: true }).click();
  await expect(modal(page).filter({ hasText: text })).toHaveCount(0);
}

export async function loginParticipant(page: Page, phone: string, password: string) {
  await page.goto('/connexion');
  await page.locator('#phone').fill(phone);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}

export async function loginCompany(page: Page, identifier: string, password: string) {
  await page.goto('/entreprise/connexion');
  await page.locator('#identifier').fill(identifier);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}

export async function loginAdmin(page: Page, path = '/admin') {
  await page.goto('/admin/connexion');
  await page.locator('#email').fill(ADMIN.email);
  await page.locator('#password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL('/admin');
  if (path !== '/admin') await page.goto(path);
}

/** Image PNG d'un pixel et PDF minimal pour les envois de fichiers. */
export const PNG = {
  name: 'image.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
    'base64',
  ),
};
export const PDF = {
  name: 'cv.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n'),
};
