import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { randomInt } from 'node:crypto';
import { ADMIN, API, DEFAULT_COMPANY_PASSWORD, PASSWORD } from './env';
import { freePhone } from './vivier';

/** Préparation des données d'un test, directement par l'API. */

export const unique = (label: string): string => `${label} ${randomInt(100_000, 1_000_000)}`;
export const companyPhone = (): string => `9${randomInt(1_000_000, 10_000_000)}`;
export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export function isoDay(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('en-CA');
}

async function json<T>(response: APIResponse): Promise<T> {
  expect(response.ok(), `${response.url()} : ${response.status()} ${await response.text()}`).toBe(
    true,
  );
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function token(
  request: APIRequestContext,
  identifier: string,
  password: string,
): Promise<string> {
  const response = await request.post(`${API}/auth/login`, { data: { identifier, password } });
  return (await json<{ accessToken: string }>(response)).accessToken;
}

export const adminToken = (request: APIRequestContext) =>
  token(request, ADMIN.email, ADMIN.password);

export interface Company {
  id: number;
  name: string;
  email: string;
  phone: string;
}

/** Entreprise telle que l'administrateur la crée : mot de passe par défaut. */
export async function newCompany(request: APIRequestContext): Promise<Company> {
  const name = unique('Société');
  const phone = companyPhone();
  const response = await request.post(`${API}/recruiters`, {
    headers: bearer(await adminToken(request)),
    data: { companyName: name, phone, email: '', sector: 'Numérique' },
  });
  const created = await json<{ id: number; email: string }>(response);
  return { id: created.id, name, email: created.email, phone };
}

/** Entreprise qui a déjà remplacé son mot de passe par défaut. */
export async function activeCompany(
  request: APIRequestContext,
): Promise<Company & { password: string; token: string }> {
  const company = await newCompany(request);
  const first = await token(request, company.email, DEFAULT_COMPANY_PASSWORD);
  const response = await request.post(`${API}/auth/password`, {
    headers: bearer(first),
    data: { currentPassword: DEFAULT_COMPANY_PASSWORD, newPassword: PASSWORD },
  });
  const session = await json<{ accessToken: string }>(response);
  return { ...company, password: PASSWORD, token: session.accessToken };
}

export interface Participant {
  phone: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export async function newParticipant(request: APIRequestContext): Promise<Participant> {
  const phone = freePhone();
  const participant: Participant = {
    phone,
    email: `e2e.${phone}@example.invalid`,
    firstName: 'Awa',
    lastName: unique('Test'),
    password: PASSWORD,
  };
  const sent = await json<{ demoCode: string }>(
    await request.post(`${API}/registrations/otp`, { data: { phone } }),
  );
  const proof = await json<{ verificationToken: string }>(
    await request.post(`${API}/registrations/otp/verification`, {
      data: { phone, code: sent.demoCode },
    }),
  );
  await json(
    await request.post(`${API}/registrations`, {
      data: {
        verificationToken: proof.verificationToken,
        participant: { ...participant, bio: '' },
      },
    }),
  );
  return participant;
}

export interface Offer {
  id: number;
  title: string;
}

export async function newOffer(
  request: APIRequestContext,
  companyToken: string,
  overrides: Record<string, unknown> = {},
): Promise<Offer> {
  const response = await request.post(`${API}/recruiters/me/offers`, {
    headers: bearer(companyToken),
    data: {
      title: unique('Poste'),
      description: 'Description du poste de test.',
      type: 'CDI',
      presenceType: 'IN_PERSON',
      city: 'Ouagadougou',
      deadline: isoDay(30),
      skills: ['Java'],
      ...overrides,
    },
  });
  return json<Offer>(response);
}

export async function publish(request: APIRequestContext, offerId: number): Promise<void> {
  await json(
    await request.patch(`${API}/offers/${offerId}/moderation`, {
      headers: bearer(await adminToken(request)),
      data: { status: 'PUBLISHED' },
    }),
  );
}
