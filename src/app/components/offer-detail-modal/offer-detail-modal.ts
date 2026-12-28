import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ApiImage } from '../../directives/api-image';
import {
  ApiOffer,
  DEFAULT_POSTER,
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  PRESENCE_LABELS,
  displayedStatus,
  frenchDate,
  posterAddress,
} from '../../models/offer.model';
import { ALL_OFFERS } from '../../services/offers-api.service';

/** Détail d'une offre, côté administration : l'affiche en entier et tous les champs. */
@Component({
  selector: 'app-offer-detail-modal',
  imports: [ApiImage],
  templateUrl: './offer-detail-modal.html',
  // Même fenêtre que le détail d'un participant.
  styleUrls: ['../participant-modal/participant-modal.css', './offer-detail-modal.css'],
})
export class OfferDetailModal {
  readonly offer = input.required<ApiOffer>();
  readonly closed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly presenceLabels = PRESENCE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;
  protected readonly poster = computed(() => posterAddress(ALL_OFFERS, this.offer()));
  protected readonly status = computed(() => OFFER_STATUS_LABELS[displayedStatus(this.offer())]);
  protected readonly deadline = computed(() => frenchDate(this.offer().deadline));

  constructor() {
    afterNextRender(() => {
      const box = this.box().nativeElement;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });
  }

  /** Touche Échap. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }
}
