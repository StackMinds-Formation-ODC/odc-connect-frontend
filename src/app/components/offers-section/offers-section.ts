import { Component, computed, inject, signal } from '@angular/core';
import { DEFAULT_POSTER, OFFER_TYPE_LABELS, Offer, OfferType } from '../../models/offer.model';
import { OffersService } from '../../services/offers.service';
import { OfferModal } from '../offer-modal/offer-modal';
import { ApiImage } from '../../directives/api-image';
import { Pagination } from '../pagination/pagination';

@Component({
  selector: 'app-offers-section',
  imports: [OfferModal, ApiImage, Pagination],
  templateUrl: './offers-section.html',
  styleUrl: './offers-section.css',
})
export class OffersSection {
  private readonly service = inject(OffersService);
  protected readonly list = this.service.list;
  protected readonly isDemo = this.service.isDemo;
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;

  private readonly selectedId = signal<number | null>(null);
  /** Relue dans la liste : elle suit les changements, comme une candidature envoyée. */
  protected readonly selected = computed(
    () => this.list.items().find((offer) => offer.id === this.selectedId()) ?? null,
  );

  constructor() {
    this.service.load();
  }

  protected find(search: string): void {
    this.service.filter({ search });
  }

  protected filterType(type: string): void {
    this.service.filter({ type: type as OfferType | '' });
  }

  protected filterDomain(domain: string): void {
    this.service.filter({ domain });
  }

  protected open(offer: Offer | null): void {
    this.selectedId.set(offer?.id ?? null);
  }
}
