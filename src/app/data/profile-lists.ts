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
  /** Étiquette courte, comme le type d'expérience ou le niveau. */
  badge?: string;
  subtitle?: string;
  period?: string;
  text?: string;
  link?: string;
  /** Jauge : `value` segments remplis sur `max`. */
  meter?: { value: number; max: number };
}

export interface ProfileListConfig {
  /** Segment d'URL sous `/participants/me`. */
  resource: string;
  title: string;
  /** Classe Font Awesome. */
  icon: string;
  /** Frise pour ce qui se date, cartes pour le reste. */
  layout: 'cards' | 'timeline';
  addLabel: string;
  empty: string;
  hint: string;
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
    icon: 'fa-wand-magic-sparkles',
    layout: 'cards',
    hint: 'Montrez aux recruteurs ce que vous savez faire.',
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
      badge: labelOf(SKILL_LEVELS, item['level']),
      subtitle: item['yearsExperience'] ? `${item['yearsExperience']} an(s) d’expérience` : '',
      meter: { value: Number(item['level']), max: SKILL_LEVELS.length },
    }),
  },
  {
    resource: 'experiences',
    icon: 'fa-briefcase',
    layout: 'timeline',
    hint: 'Emplois, stages, certifications, événements et engagements.',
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
      badge: labelOf(EXPERIENCE_TYPES, item['type']),
      subtitle: join(item['organization'], item['location']),
      period: [month(item['startDate']), month(item['endDate'])].filter(Boolean).join(' – '),
      text: text(item['description']),
    }),
  },
  {
    resource: 'formations',
    icon: 'fa-graduation-cap',
    layout: 'timeline',
    hint: 'Vos diplômes et les cycles que vous suivez.',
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
      subtitle: text(item['school']),
      period: [item['startYear'], item['endYear']].filter(Boolean).join(' – '),
      text: text(item['description']),
    }),
  },
  {
    resource: 'projects',
    icon: 'fa-rocket',
    layout: 'cards',
    hint: 'Vos réalisations parlent pour vous.',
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
      subtitle: text(item['technologies']),
      text: text(item['description']),
      link: text(item['url']),
    }),
  },
  {
    resource: 'languages',
    icon: 'fa-language',
    layout: 'cards',
    hint: 'Les langues que vous parlez et votre aisance.',
    title: 'Langues',
    addLabel: 'Ajouter une langue',
    empty: 'Aucune langue renseignée.',
    fields: [
      { name: 'name', label: 'Langue', type: 'text', required: true },
      { name: 'level', label: 'Niveau', type: 'select', required: true, options: LANGUAGE_LEVELS },
    ],
    view: (item) => ({
      title: text(item['name']),
      badge: labelOf(LANGUAGE_LEVELS, item['level']),
      // La liste va du plus au moins à l'aise.
      meter: {
        value:
          LANGUAGE_LEVELS.length -
          LANGUAGE_LEVELS.findIndex((level) => level.value === item['level']),
        max: LANGUAGE_LEVELS.length,
      },
    }),
  },
];
