import { Component, DestroyRef, inject, input, output } from '@angular/core';
import { DEFAULT_POSTER, OFFER_TYPE_LABELS, Offer } from '../../models/offer.model';

import { ApiImage } from '../../directives/api-image';

@Component({
  selector: 'app-offer-modal',
  imports: [ApiImage],
  templateUrl: './offer-modal.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class OfferModal {
  readonly offer = input.required<Offer>();
  readonly closed = output<void>();
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;

  constructor() {
    document.body.style.overflow = 'hidden';
    inject(DestroyRef).onDestroy(() => (document.body.style.overflow = ''));
  }
}
