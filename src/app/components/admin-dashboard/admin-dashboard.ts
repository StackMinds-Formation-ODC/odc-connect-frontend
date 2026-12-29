import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, Subject, catchError, debounce, of, switchMap, timer } from 'rxjs';
import { AdminAccountService } from '../../services/admin-account.service';
import { ApiSessionService } from '../../services/api-session.service';
import { Participant } from '../../models/participant.model';
import { ParticipantsService } from '../../services/participants.service';
import { Statistics, StatisticsService } from '../../services/statistics.service';
import { AdminAbout } from '../admin-about/admin-about';
import { AdminAccountModal } from '../admin-account-modal/admin-account-modal';
import { AdminApplications } from '../admin-applications/admin-applications';
import { AdminCompanies } from '../admin-companies/admin-companies';
import { AdminOffers } from '../admin-offers/admin-offers';
import { AdminStatistics } from '../admin-statistics/admin-statistics';
import { ParticipantModal } from '../participant-modal/participant-modal';
import { VivierImportModal } from '../vivier-import-modal/vivier-import-modal';
import { DialogService } from '../../services/dialog.service';
import { Pagination } from '../pagination/pagination';

/** Attente après la dernière frappe avant d'interroger l'API. */
const SEARCH_DELAY_MS = 300;

const SECTION_TITLES = {
  companies: 'Entreprises',
  offers: 'Offres',
  applications: 'Candidatures',
  statistics: 'Statistiques',
  about: 'À propos',
};

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    RouterLink,
    AdminAbout,
    AdminAccountModal,
    AdminApplications,
    AdminCompanies,
    AdminOffers,
    AdminStatistics,
    Pagination,
    ParticipantModal,
    VivierImportModal,
  ],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminDashboard {
  private readonly dialog = inject(DialogService);
  private readonly service = inject(ParticipantsService);
  private readonly session = inject(ApiSessionService);
  private readonly statistics = inject(StatisticsService);
  protected readonly account = inject(AdminAccountService);
  protected readonly accountOpen = signal(false);
  protected readonly importOpen = signal(false);

  /** Rubrique affichée ; absente sur le tableau de bord des participants. */
  protected readonly section: keyof typeof SECTION_TITLES | undefined =
    inject(ActivatedRoute).snapshot.data['section'];
  protected readonly title = this.section ? SECTION_TITLES[this.section] : 'Tableau de bord';
  protected readonly menuOpen = signal(false);
  /** Participant affiché dans la fenêtre de détail. */
  protected readonly selected = signal<Participant | null>(null);
  protected readonly today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  protected readonly stats = this.service.stats;
  protected readonly participants = this.service.participants;
  protected readonly pagination = this.service.pagination;
  /** Chiffres du vivier ; absents tant que l'API n'a pas répondu. */
  protected readonly vivier = signal<Statistics['participants'] | null>(null);

  private search = '';
  private readonly queries = new Subject<{ page: number; wait: number }>();

  constructor() {
    this.queries
      .pipe(
        debounce(({ wait }) => (wait ? timer(wait) : of(0))),
        // switchMap : une réponse tardive n'écrase pas celle d'une recherche plus récente.
        switchMap(({ page }) =>
          this.service.load(page, this.search).pipe(
            catchError((error) => {
              this.dialog.apiError(error);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
    this.account.load().subscribe({ error: (error) => this.dialog.apiError(error) });
    if (!this.section) {
      this.goTo(1);
      this.service.loadStats().subscribe({ error: (error) => this.dialog.apiError(error) });
      this.loadVivier();
    }
  }

  protected loadVivier(): void {
    this.statistics.load().subscribe({
      next: ({ participants }) => this.vivier.set(participants),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected goTo(page: number): void {
    this.queries.next({ page, wait: 0 });
  }

  /** Une nouvelle recherche repart de la première page. */
  protected find(term: string): void {
    this.search = term;
    this.queries.next({ page: 1, wait: SEARCH_DELAY_MS });
  }

  protected async revoke(p: Participant): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Révoquer l'accès de ${p.firstName} ${p.lastName} ? Cette personne ne pourra plus se connecter.`,
      { action: 'Révoquer', tone: 'danger' },
    );
    if (!confirmed) return;
    this.service.setAccess(p.id, false).subscribe({
      next: () => this.dialog.success("L'accès a été révoqué."),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected async restore(p: Participant): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Rétablir l'accès de ${p.firstName} ${p.lastName} ?`,
      { action: 'Rétablir', tone: 'success' },
    );
    if (!confirmed) return;
    this.service.setAccess(p.id, true).subscribe({
      next: () => this.dialog.success("L'accès a été rétabli."),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected logout(): void {
    this.session.logout();
  }
}
