import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AccountStatus } from '../../models/account.model';
import { Participant } from '../../models/participant.model';
import { ParticipantsService } from '../../services/participants.service';
import { AdminCompanies } from '../admin-companies/admin-companies';
import { AdminOffers } from '../admin-offers/admin-offers';
import { DialogService } from '../../services/dialog.service';

const STATUS_LABELS: Record<AccountStatus, string> = {
  unverified: 'Non vérifié',
  pending: 'En attente',
  approved: 'Validé',
  rejected: 'Refusé',
  suspended: 'Suspendu',
};

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, AdminCompanies, AdminOffers],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminDashboard {
  private readonly dialog = inject(DialogService);
  private readonly service = inject(ParticipantsService);
  private readonly session = inject(ApiSessionService);

  /** Rubrique affichée ; absente sur le tableau de bord des participants. */
  protected readonly section: 'companies' | 'offers' | undefined =
    inject(ActivatedRoute).snapshot.data['section'];
  protected readonly labels = STATUS_LABELS;
  protected readonly menuOpen = signal(false);
  protected readonly search = signal('');
  protected readonly status = signal('all');
  protected readonly today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  protected readonly stats = computed(() => {
    const list = this.service.participants();
    const count = (status: AccountStatus) => list.filter((p) => p.status === status).length;
    return {
      total: list.length,
      pending: count('pending'),
      approved: count('approved'),
      rejected: count('rejected'),
    };
  });

  protected readonly filtered = computed(() => {
    const term = this.search().toLowerCase().trim();
    return this.service
      .participants()
      .filter(
        (p) =>
          (`${p.firstName} ${p.lastName}`.toLowerCase().includes(term) || p.phone.includes(term)) &&
          (this.status() === 'all' || p.status === this.status()),
      );
  });

  constructor() {
    this.service.load().subscribe({ error: (error) => this.dialog.apiError(error) });
  }

  protected async approve(p: Participant): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Voulez-vous valider le compte de ${p.firstName} ${p.lastName} ?`,
      { action: 'Valider', tone: 'success' },
    );
    if (!confirmed) return;
    this.service.decide(p.id, 'approved').subscribe({
      next: () => this.dialog.success('Le compte du participant a été validé.'),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected async reject(p: Participant): Promise<void> {
    const reason = await this.dialog.prompt(
      `Refuser le compte de ${p.firstName} ${p.lastName} ?`,
      'Motif du refus',
      { title: 'Refus du compte', action: 'Refuser', tone: 'danger' },
    );
    if (reason === null) return;
    this.service.decide(p.id, 'rejected', reason).subscribe({
      next: () => this.dialog.success('La demande a été refusée.'),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected logout(): void {
    this.session.logout();
  }
}
