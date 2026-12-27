import { HttpErrorResponse } from '@angular/common/http';
import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AccountStatus } from '../../models/account.model';
import { Participant } from '../../models/participant.model';
import { ParticipantsService } from '../../services/participants.service';

const STATUS_LABELS: Record<AccountStatus, string> = {
  unverified: 'Non vérifié',
  pending: 'En attente',
  approved: 'Validé',
  rejected: 'Refusé',
  suspended: 'Suspendu',
};

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminDashboard {
  private readonly service = inject(ParticipantsService);
  private readonly session = inject(ApiSessionService);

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
    this.service.load().subscribe({ error: (error) => this.fail(error) });
  }

  protected approve(p: Participant): void {
    if (!confirm(`Voulez-vous valider le compte de ${p.firstName} ${p.lastName} ?`)) return;
    this.service.decide(p.id, 'approved').subscribe({
      next: () => alert('Le compte du participant a été validé.'),
      error: (error) => this.fail(error),
    });
  }

  protected reject(p: Participant): void {
    const reason = prompt('Veuillez indiquer le motif du refus :');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('Le motif du refus est obligatoire.');
      return;
    }
    this.service.decide(p.id, 'rejected', reason.trim()).subscribe({
      next: () => alert('La demande a été refusée.'),
      error: (error) => this.fail(error),
    });
  }

  protected logout(): void {
    this.session.logout();
  }

  private fail(error: HttpErrorResponse): void {
    // Un 401 est déjà traité par l'intercepteur (retour à la connexion).
    if (error.status === 401) return;
    alert((error.status && error.error?.message) || 'Serveur injoignable. Réessayez plus tard.');
  }
}
