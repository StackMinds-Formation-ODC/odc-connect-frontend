import {
  activeCompany,
  adminToken,
  bearer,
  newCompany,
  newOffer,
  newParticipant,
  token,
} from './support/api';
import { API, DEFAULT_COMPANY_PASSWORD } from './support/env';
import { expect, test } from './support/fixtures';
import { freePhone } from './support/vivier';

test.describe('Droits d’accès de l’API', () => {
  test('sans jeton, les données sont fermées', async ({ request }) => {
    for (const path of ['participants', 'recruiters', 'offers', 'users', 'skills']) {
      expect((await request.get(`${API}/${path}`)).status(), path).toBe(401);
    }
    const creation = await request.post(`${API}/recruiters`, {
      data: { companyName: 'Intrus', phone: '91234567' },
    });
    expect(creation.status()).toBe(401);
  });

  test('chaque rôle reste dans son espace', async ({ request }) => {
    const person = await newParticipant(request);
    const participant = bearer(await token(request, person.phone, person.password));
    const company = bearer((await activeCompany(request)).token);

    for (const path of ['participants', 'recruiters', 'offers', 'users']) {
      expect((await request.get(`${API}/${path}`, { headers: participant })).status()).toBe(403);
      expect((await request.get(`${API}/${path}`, { headers: company })).status()).toBe(403);
    }
    expect((await request.get(`${API}/participants/me`, { headers: company })).status()).toBe(403);
    expect((await request.get(`${API}/recruiters/me`, { headers: participant })).status()).toBe(
      403,
    );
  });

  test('une entreprise ne touche pas aux offres d’une autre', async ({ request }) => {
    const owner = await activeCompany(request);
    const other = await activeCompany(request);
    const offer = await newOffer(request, owner.token);
    const response = await request.delete(`${API}/recruiters/me/offers/${offer.id}`, {
      headers: bearer(other.token),
    });
    expect(response.status()).toBe(404);
  });

  test('le mot de passe par défaut ne donne aucun droit', async ({ request }) => {
    const company = await newCompany(request);
    const first = await token(request, company.email, DEFAULT_COMPANY_PASSWORD);
    const response = await request.get(`${API}/recruiters/me/offers`, { headers: bearer(first) });
    expect(response.status()).toBe(403);
  });

  test('pas de compte sans numéro vérifié', async ({ request }) => {
    const phone = freePhone();
    const response = await request.post(`${API}/registrations`, {
      data: {
        verificationToken: 'invente',
        participant: {
          phone,
          email: `x.${phone}@example.invalid`,
          password: 'motdepasse-1',
          firstName: 'X',
          lastName: 'Y',
        },
      },
    });
    expect(response.status()).toBe(403);
  });

  test('le code OTP bloque après trois essais', async ({ request }) => {
    const phone = freePhone();
    const sent = await (await request.post(`${API}/registrations/otp`, { data: { phone } })).json();
    const wrong = sent.demoCode === '000000' ? '111111' : '000000';
    const verify = (code: string) =>
      request.post(`${API}/registrations/otp/verification`, { data: { phone, code } });
    for (let attempt = 0; attempt < 3; attempt++) await verify(wrong);
    expect((await verify(sent.demoCode)).status()).toBe(429);
  });

  test('aucune réponse ne contient de mot de passe', async ({ request }) => {
    const headers = bearer(await adminToken(request));
    for (const path of ['participants', 'recruiters', 'users', 'admins']) {
      const body = await (await request.get(`${API}/${path}`, { headers })).text();
      expect(body, path).not.toMatch(/password_?hash|\$2[aby]\$/i);
    }
  });

  test('un faux fichier image est refusé', async ({ request }) => {
    const company = await activeCompany(request);
    const response = await request.put(`${API}/recruiters/me/logo`, {
      headers: bearer(company.token),
      multipart: {
        file: { name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from('pas une image') },
      },
    });
    expect(response.status()).toBe(400);
  });
});
