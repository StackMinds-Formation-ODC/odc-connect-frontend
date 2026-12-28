import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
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

/** Classes de couleur du tableau de bord. */
const STATUS_CLASSES: Record<OfferStatus, string> = {
  PENDING_MODERATION: 'pending',
  PUBLISHED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'rejected',
};

@Component({
  selector: 'app-admin-offers',
  imports: [ApiImage],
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

  protected readonly offers = signal<ApiOffer[]>([]);
  protected readonly status = signal<OfferStatus | 'all'>('PENDING_MODERATION');
  protected readonly pending = computed(
    () => this.offers().filter((o) => o.status === 'PENDING_MODERATION').length,
  );
  protected readonly filtered = computed(() =>
    this.offers().filter((o) => this.status() === 'all' || displayedStatus(o) === this.status()),
  );

  constructor() {
    this.api.all().subscribe({
      next: (offers) => this.offers.set([...offers].sort((a, b) => b.id - a.id)),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected posterOf(offer: ApiOffer): string | null {
    return posterAddress(ALL_OFFERS, offer);
  }

  protected filter(value: string): void {
    this.status.set(value as OfferStatus | 'all');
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

  private moderate(offer: ApiOffer, status: 'PUBLISHED' | 'REJECTED', comment?: string): void {
    this.api.moderate(offer.id, status, comment).subscribe({
      next: (updated) =>
        this.offers.update((list) => list.map((o) => (o.id === updated.id ? updated : o))),
      error: (error) => this.dialog.apiError(error),
    });
  }
}
