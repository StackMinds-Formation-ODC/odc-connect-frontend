import { Injectable, inject, signal } from '@angular/core';
import { AccountStore } from './account-store';
import { AccountStatus, Participant } from './models';

const DEMO_PARTICIPANTS: Participant[] = [
  {
    id: '1',
    firstName: 'SAIDOU',
    lastName: 'GUIGUEMDE',
    phone: '+226 70 00 00 01',
    date: '20/12/2026',
    status: 'pending',
  },
  {
    id: '2',
    firstName: 'ADAMA',
    lastName: 'OUEDRAOGO',
    phone: '+226 70 00 00 02',
    date: '19/12/2026',
    status: 'pending',
  },
  {
    id: '3',
    firstName: 'FATIMA',
    lastName: 'TRAORE',
    phone: '+226 70 00 00 03',
    date: '18/12/2026',
    status: 'approved',
  },
  {
    id: '4',
    firstName: 'IBRAHIM',
    lastName: 'KABORE',
    phone: '+226 70 00 00 04',
    date: '17/12/2026',
    status: 'pending',
  },
  {
    id: '5',
    firstName: 'AISSA',
    lastName: 'SAWADOGO',
    phone: '+226 70 00 00 05',
    date: '16/12/2026',
    status: 'rejected',
    reason: 'Informations personnelles incomplètes.',
  },
];

@Injectable({ providedIn: 'root' })
export class ParticipantsService {
  private readonly store = inject(AccountStore);
  private readonly list = signal<Participant[]>(DEMO_PARTICIPANTS);
  readonly participants = this.list.asReadonly();

  /** Ajoute (ou actualise) le compte créé depuis l'inscription. */
  load(): void {
    const account = this.store.reload();
    this.list.update((list) => {
      const demo = list.filter((p) => !p.local);
      if (!account) return demo;
      return [
        ...demo,
        {
          id: 'demo-account',
          firstName: account.firstName,
          lastName: account.lastName,
          phone: account.phone || 'Non renseigné',
          date: new Date().toLocaleDateString('fr-FR'),
          status: account.status,
          local: true,
        },
      ];
    });
  }

  decide(
    id: string,
    status: Extract<AccountStatus, 'approved' | 'rejected'>,
    reason?: string,
  ): void {
    const target = this.list().find((p) => p.id === id);
    if (!target || target.status !== 'pending') return;

    this.list.update((list) => list.map((p) => (p.id === id ? { ...p, status, reason } : p)));

    const account = target.local ? this.store.reload() : null;
    if (account) this.store.save({ ...account, status, reason });
  }
}
