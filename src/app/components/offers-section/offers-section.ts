import { Component, computed, inject, signal } from '@angular/core';
import { DEFAULT_POSTER, OFFER_TYPE_LABELS, Offer } from '../../models/offer.model';
import { OffersService } from '../../services/offers.service';
import { OfferModal } from '../offer-modal/offer-modal';
import { ApiImage } from '../../directives/api-image';

@Component({
  selector: 'app-offers-section',
  imports: [OfferModal, ApiImage],
  templateUrl: './offers-section.html',
})
export class OffersSection {
  private readonly service = inject(OffersService);
  private readonly offers = this.service.offers;
  protected readonly failed = this.service.failed;
  protected readonly hasDomains = computed(() => this.offers().some((offer) => offer.domain));
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;

  protected readonly search = signal('');
  protected readonly type = signal('');
  protected readonly domain = signal('');
  protected readonly selected = signal<Offer | null>(null);

  constructor() {
    this.service.load();
  }

  protected readonly filtered = computed(() => {
    const term = this.search().toLowerCase().trim();
    return this.offers().filter(
      (offer) =>
        [
          offer.title,
          offer.company,
          offer.description,
          offer.location,
          ...(offer.skills ?? []),
        ].some((v) => v.toLowerCase().includes(term)) &&
        (!this.type() || offer.type === this.type()) &&
        (!this.domain() || offer.domain === this.domain()),
    );
  });
}
