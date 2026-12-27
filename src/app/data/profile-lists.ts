export interface ProfileField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'month' | 'number' | 'select' | 'url';
  required?: boolean;
  /** La valeur envoyée à l'API est un nombre. */
  numeric?: boolean;
  options?: readonly { value: string; label: string }[];
  /** Adresse d'une liste `{ name }` proposée à la saisie. */
  suggestions?: string;
}

export type ProfileItem = { id: number } & Record<string, string | number | null>;

export interface ProfileItemView {
  title: string;
  details: string;
  text?: string;
  link?: string;
}

export interface ProfileListConfig {
  /** Segment d'URL sous `/participants/me`. */
  resource: string;
  title: string;
  addLabel: string;
  empty: string;
  fields: readonly ProfileField[];
  view(item: ProfileItem): ProfileItemView;
}

const EXPERIENCE_TYPES = [
  { value: 'JOB', label: 'Emploi' },
  { value: 'INTERNSHIP', label: 'Stage' },
  { value: 'CERTIFICATION', label: 'Certification' },
  { value: 'EVENT', label: 'Événement' },
  { value: 'COMMITMENT', label: 'Engagement' },
];

const SKILL_LEVELS = [
  { value: '1', label: 'Débutant' },
  { value: '2', label: 'Intermédiaire' },
  { value: '3', label: 'Avancé' },
];

const LANGUAGE_LEVELS = [
  { value: 'NATIVE', label: 'Langue maternelle' },
  { value: 'FLUENT', label: 'Courant' },
  { value: 'INTERMEDIATE', label: 'Intermédiaire' },
  { value: 'BEGINNER', label: 'Débutant' },
];

const labelOf = (options: readonly { value: string; label: string }[], value: unknown): string =>
  options.find((option) => option.value === String(value))?.label ?? '';

const month = (date: unknown): string =>
  date
    ? new Date(String(date)).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
    : '';

const join = (...parts: unknown[]): string => parts.filter(Boolean).join(' · ');

const text = (value: unknown): string => String(value ?? '');

export const PROFILE_LISTS: readonly ProfileListConfig[] = [
  {
    resource: 'skills',
    title: 'Compétences',
    addLabel: 'Ajouter une compétence',
    empty: 'Aucune compétence renseignée.',
    fields: [
      {
        name: 'name',
        label: 'Compétence',
        type: 'text',
        required: true,
        suggestions: '/skills',
      },
      {
        name: 'level',
        label: 'Niveau',
        type: 'select',
        required: true,
        numeric: true,
        options: SKILL_LEVELS,
      },
      { name: 'yearsExperience', label: 'Années d’expérience', type: 'number', numeric: true },
    ],
    view: (item) => ({
      title: text(item['name']),
      details: join(
        labelOf(SKILL_LEVELS, item['level']),
        item['yearsExperience'] ? `${item['yearsExperience']} an(s)` : '',
      ),
    }),
  },
  {
    resource: 'experiences',
    title: 'Expériences',
    addLabel: 'Ajouter une expérience',
    empty: 'Aucune expérience renseignée.',
    fields: [
      { name: 'type', label: 'Type', type: 'select', required: true, options: EXPERIENCE_TYPES },
      { name: 'title', label: 'Titre', type: 'text', required: true },
      { name: 'organization', label: 'Organisme', type: 'text' },
      { name: 'location', label: 'Lieu', type: 'text' },
      { name: 'startDate', label: 'Début', type: 'month', required: true },
      { name: 'endDate', label: 'Fin', type: 'month' },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
    view: (item) => ({
      title: text(item['title']),
      details: join(
        labelOf(EXPERIENCE_TYPES, item['type']),
        item['organization'],
        item['location'],
        [month(item['startDate']), month(item['endDate'])].filter(Boolean).join(' – '),
      ),
      text: text(item['description']),
    }),
  },
  {
    resource: 'formations',
    title: 'Formations',
    addLabel: 'Ajouter une formation',
    empty: 'Aucune formation renseignée.',
    fields: [
      { name: 'degree', label: 'Diplôme ou cycle', type: 'text', required: true },
      { name: 'school', label: 'Établissement', type: 'text', required: true },
      {
        name: 'startYear',
        label: 'Année de début',
        type: 'number',
        required: true,
        numeric: true,
      },
      { name: 'endYear', label: 'Année de fin', type: 'number', numeric: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
    view: (item) => ({
      title: text(item['degree']),
      details: join(
        item['school'],
        [item['startYear'], item['endYear']].filter(Boolean).join(' – '),
      ),
      text: text(item['description']),
    }),
  },
  {
    resource: 'projects',
    title: 'Projets',
    addLabel: 'Ajouter un projet',
    empty: 'Aucun projet renseigné.',
    fields: [
      { name: 'name', label: 'Nom du projet', type: 'text', required: true },
      { name: 'technologies', label: 'Technologies', type: 'text' },
      { name: 'url', label: 'Lien', type: 'url' },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
    view: (item) => ({
      title: text(item['name']),
      details: text(item['technologies']),
      text: text(item['description']),
      link: text(item['url']),
    }),
  },
  {
    resource: 'languages',
    title: 'Langues',
    addLabel: 'Ajouter une langue',
    empty: 'Aucune langue renseignée.',
    fields: [
      { name: 'name', label: 'Langue', type: 'text', required: true },
      { name: 'level', label: 'Niveau', type: 'select', required: true, options: LANGUAGE_LEVELS },
    ],
    view: (item) => ({
      title: text(item['name']),
      details: labelOf(LANGUAGE_LEVELS, item['level']),
    }),
  },
];
