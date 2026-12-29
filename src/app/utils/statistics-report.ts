import { APPLICATION_STATUS_LABELS, ApplicationStatus } from '../models/application.model';
import {
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  OfferStatus,
  OfferType,
} from '../models/offer.model';
import { Count, Statistics } from '../services/statistics.service';

type Row = (string | number)[];

/** Toutes les données du bilan, une section après l'autre. */
export function reportRows(data: Statistics, day: string): Row[] {
  const { participants: people, companies } = data;
  const section = (title: string, head: Row, rows: Row[]): Row[] => [[], [title], head, ...rows];
  const counts = (items: Count[], label: (key: string) => string = (key) => key): Row[] =>
    items.map(({ key, value }) => [label(key), value]);

  return [
    ['Bilan ODC Connect', day],
    ...section(
      'Vivier et participants',
      ['Indicateur', 'Nombre'],
      [
        ['Numéros du vivier', people.vivier],
        ['Inscrits', people.registered],
        ['Profil complété à 50 % ou plus', people.eligible],
        ['Ont postulé', people.applied],
        ['Ont été acceptés', people.accepted],
        ['Comptes participants', people.total],
        ['Accès révoqués', people.revoked],
      ],
    ),
    ...section(
      'Entreprises et entretiens',
      ['Indicateur', 'Nombre'],
      [
        ['Comptes entreprise', companies.total],
        ['Comptes actifs', companies.active],
        ['Entreprises qui recrutent', companies.recruiting],
        ['Entretiens programmés', data.interviews],
      ],
    ),
    ...section(
      'Par mois',
      ['Mois', 'Candidatures', 'Inscriptions'],
      data.applicationsByMonth.map(({ key, value }, index) => [
        key,
        value,
        data.registrationsByMonth[index]?.value ?? 0,
      ]),
    ),
    ...section(
      'Candidatures par statut',
      ['Statut', 'Nombre'],
      counts(
        data.applicationsByStatus,
        (key) => APPLICATION_STATUS_LABELS[key as ApplicationStatus],
      ),
    ),
    ...section(
      'Offres par statut',
      ['Statut', 'Nombre'],
      counts(data.offersByStatus, (key) => OFFER_STATUS_LABELS[key as OfferStatus]),
    ),
    ...section(
      'Offres par type',
      ['Type', 'Nombre'],
      counts(data.offersByType, (key) => OFFER_TYPE_LABELS[key as OfferType]),
    ),
    ...section(
      'Offres les plus demandées',
      ['Offre', 'Entreprise', 'Candidatures'],
      data.topOffers.map((offer) => [offer.title, offer.companyName, offer.applications]),
    ),
    ...section(
      'Compétences des participants',
      ['Compétence', 'Profils'],
      counts(data.participantSkills),
    ),
    ...section('Compétences demandées', ['Compétence', 'Offres'], counts(data.offerSkills)),
    ...section(
      'Complétion des profils',
      ['Tranche', 'Profils'],
      counts(data.completion, (key) => `${key.replace('-', ' à ')} %`),
    ),
  ];
}

/** CSV lisible par un tableur en français : point-virgule, et marque d'ordre pour les accents. */
export function toCsv(rows: Row[]): string {
  const cell = (value: string | number) => {
    let text = String(value);
    // Un texte saisi par un utilisateur ne doit pas devenir une formule.
    if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n');
}
