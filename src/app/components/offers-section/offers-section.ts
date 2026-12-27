import { Component, computed, inject, signal } from '@angular/core';
import { Offer } from '../../models/offer.model';
import { OffersService } from '../../services/offers.service';
import { OfferModal } from '../offer-modal/offer-modal';

@Component({
  selector: 'app-offers-section',
  imports: [OfferModal],
  templateUrl: './offers-section.html',
})
export class OffersSection {
  private readonly offers = inject(OffersService).offers;

  protected readonly search = signal('');
  protected readonly type = signal('');
  protected readonly domain = signal('');
  protected readonly selected = signal<Offer | null>(null);

  protected readonly filtered = computed(() => {
    const term = this.search().toLowerCase().trim();
    return this.offers().filter(
      (offer) =>
        [offer.title, offer.company, offer.description, offer.location].some((v) =>
          v.toLowerCase().includes(term),
        ) &&
        (!this.type() || offer.type === this.type()) &&
        (!this.domain() || offer.domain === this.domain()),
    );
  });
}
