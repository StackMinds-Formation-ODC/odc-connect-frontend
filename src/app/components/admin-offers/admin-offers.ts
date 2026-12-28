import { HttpErrorResponse } from '@angular/common/http';
import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { ApiImage } from '../../directives/api-image';
import {
  ApiOffer,
  DEFAULT_POSTER,
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  OfferStatus,
  PRESENCE_LABELS,
  displayedStatus,
  frenchDate,
  posterAddress,
} from '../../models/offer.model';
import { ALL_OFFERS, OffersApiService } from '../../services/offers-api.service';
import { DialogService } from '../../services/dialog.service';
import { PagedList } from '../../utils/paged-list';
import { OfferDetailModal } from '../offer-detail-modal/offer-detail-modal';
import { Pagination } from '../pagination/pagination';

/** Classes de couleur du tableau de bord. */
const STATUS_CLASSES: Record<OfferStatus, string> = {
  PENDING_MODERATION: 'pending',
  PUBLISHED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'rejected',
};

@Component({
  selector: 'app-admin-offers',
  imports: [ApiImage, OfferDetailModal, Pagination],
  templateUrl: './admin-offers.html',
  styleUrl: './admin-offers.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminOffers {
  private readonly dialog = inject(DialogService);
  private readonly api = inject(OffersApiService);

  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly presenceLabels = PRESENCE_LABELS;
  protected readonly statusLabels = OFFER_STATUS_LABELS;
  protected readonly statusClasses = STATUS_CLASSES;
  protected readonly statusOf = displayedStatus;
  protected readonly date = frenchDate;
  protected readonly defaultPoster = DEFAULT_POSTER;

  private status: OfferStatus | 'all' = 'all';
  protected readonly list = new PagedList<ApiOffer>(
    (page) => this.api.all(page, this.status),
    (error) => this.dialog.apiError(error),
  );
  protected readonly pending = signal(0);
  protected readonly selected = signal<ApiOffer | null>(null);

  /** Après une décision : la liste et le compteur « à valider » changent. */
  private readonly refresh = {
    next: () => {
      this.list.reload();
      this.countPending();
    },
    error: (error: HttpErrorResponse) => this.dialog.apiError(error),
  };

  constructor() {
    this.list.goTo(1);
    this.countPending();
  }

  protected posterOf(offer: ApiOffer): string | null {
    return posterAddress(ALL_OFFERS, offer);
  }

  protected filter(value: string): void {
    this.status = value as OfferStatus | 'all';
    this.list.goTo(1);
  }

  protected async publish(offer: ApiOffer): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Publier l'offre « ${offer.title} » de ${offer.companyName} ?`,
      { action: 'Publier', tone: 'success' },
    );
    if (!confirmed) return;
    this.moderate(offer, 'PUBLISHED');
  }

  protected async reject(offer: ApiOffer): Promise<void> {
    const reason = await this.dialog.prompt(
      `Refuser l'offre « ${offer.title} » de ${offer.companyName} ?`,
      "Motif du refus (visible par l'entreprise)",
      { title: "Refus de l'offre", action: 'Refuser', tone: 'danger' },
    );
    if (reason === null) return;
    this.moderate(offer, 'REJECTED', reason);
  }

  protected async unpublish(offer: ApiOffer): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Annuler la publication de l'offre « ${offer.title} » de ${offer.companyName} ? Les participants ne la verront plus et elle repassera en attente de validation.`,
      { action: 'Retirer', tone: 'danger' },
    );
    if (!confirmed) return;
    this.api.unpublish(offer.id).subscribe(this.refresh);
  }

  private moderate(offer: ApiOffer, status: 'PUBLISHED' | 'REJECTED', comment?: string): void {
    this.api.moderate(offer.id, status, comment).subscribe(this.refresh);
  }

  private countPending(): void {
    this.api.pendingCount().subscribe({
      next: (count) => this.pending.set(count),
      error: (error) => this.dialog.apiError(error),
    });
  }
}
