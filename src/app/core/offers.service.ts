import { Injectable, signal } from '@angular/core';
import { Offer } from './models';

const DEMO_OFFERS: Offer[] = [
  {
    id: 1,
    title: 'Développeur Web Junior',
    company: 'Tech Burkina',
    type: 'Emploi',
    domain: 'Informatique',
    location: 'Ouagadougou',
    deadline: '30/12/2026',
    description:
      'Nous recherchons un développeur web junior maîtrisant HTML, CSS, JavaScript et les bases du développement web.',
  },
  {
    id: 2,
    title: 'Stage en Design Graphique',
    company: 'Creative Studio',
    type: 'Stage',
    domain: 'Communication',
    location: 'Ouagadougou',
    deadline: '28/12/2026',
    description:
      'Participez à la création de supports de communication et développez vos compétences en design graphique.',
  },
  {
    id: 3,
    title: 'Assistant Marketing Digital',
    company: 'Digital Africa',
    type: 'Emploi',
    domain: 'Marketing',
    location: 'Ouagadougou',
    deadline: '05/01/2027',
    description:
      'Contribuez à la gestion des réseaux sociaux, aux campagnes digitales et à la stratégie de communication.',
  },
  {
    id: 4,
    title: 'Mission de Développement Frontend',
    company: 'Innovation BF',
    type: 'Mission',
    domain: 'Informatique',
    location: 'Télétravail',
    deadline: '10/01/2027',
    description:
      'Réalisez des interfaces web modernes et responsives avec HTML, CSS et JavaScript.',
  },
  {
    id: 5,
    title: 'Stage en Gestion Administrative',
    company: 'Entreprise Horizon',
    type: 'Stage',
    domain: 'Gestion',
    location: 'Koudougou',
    deadline: '15/01/2027',
    description:
      "Accompagnez l'équipe administrative dans le suivi des dossiers et la gestion documentaire.",
  },
];

@Injectable({ providedIn: 'root' })
export class OffersService {
  readonly offers = signal<readonly Offer[]>(DEMO_OFFERS).asReadonly();
}
