import { Component, DestroyRef, inject, input, output } from '@angular/core';
import { Offer } from '../../models/offer.model';

@Component({
  selector: 'app-offer-modal',
  templateUrl: './offer-modal.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class OfferModal {
  readonly offer = input.required<Offer>();
  readonly closed = output<void>();

  constructor() {
    document.body.style.overflow = 'hidden';
    inject(DestroyRef).onDestroy(() => (document.body.style.overflow = ''));
  }
}
