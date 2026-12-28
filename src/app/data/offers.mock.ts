import { Offer } from '../models/offer.model';

export const DEMO_OFFERS: Offer[] = [
  {
    id: 1,
    title: 'Développeur Web Junior',
    company: 'Tech Burkina',
    type: 'CDD',
    domain: 'Informatique',
    location: 'Ouagadougou',
    deadline: '30/12/2026',
    poster: 'images/offers/developpeur-web.svg',
    description:
      'Nous recherchons un développeur web junior maîtrisant HTML, CSS, JavaScript et les bases du développement web.',
  },
  {
    id: 2,
    title: 'Design Graphique',
    company: 'Creative Studio',
    type: 'STAGE',
    domain: 'Communication',
    location: 'Ouagadougou',
    deadline: '28/12/2026',
    poster: 'images/offers/design-graphique.svg',
    description:
      'Participez à la création de supports de communication et développez vos compétences en design graphique.',
  },
  {
    id: 3,
    title: 'Assistant Marketing Digital',
    company: 'Digital Africa',
    type: 'CDI',
    domain: 'Marketing',
    location: 'Ouagadougou',
    deadline: '05/01/2027',
    poster: 'images/offers/marketing-digital.svg',
    description:
      'Contribuez à la gestion des réseaux sociaux, aux campagnes digitales et à la stratégie de communication.',
  },
  {
    id: 4,
    title: 'Développement Frontend',
    company: 'Orange Digital Center',
    type: 'FREELANCE',
    domain: 'Informatique',
    location: 'Télétravail',
    deadline: '10/01/2027',
    poster: 'images/offers/developpement-frontend.svg',
    description:
      'Réalisez des interfaces web modernes et responsives avec HTML, CSS et JavaScript.',
  },
  {
    id: 5,
    title: 'Gestion Administrative',
    company: 'Entreprise Horizon',
    type: 'STAGE',
    domain: 'Gestion',
    location: 'Koudougou',
    deadline: '15/01/2027',
    poster: 'images/offers/gestion-administrative.svg',
    description:
      "Accompagnez l'équipe administrative dans le suivi des dossiers et la gestion documentaire.",
  },
];
