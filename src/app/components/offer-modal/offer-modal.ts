import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { APPLICATION_STATUS_LABELS } from '../../models/application.model';
import { DEFAULT_POSTER, OFFER_TYPE_LABELS, Offer, frenchDate } from '../../models/offer.model';
import { ApplicationsService } from '../../services/applications.service';
import { DialogService } from '../../services/dialog.service';
import { OffersService } from '../../services/offers.service';

import { ApiImage } from '../../directives/api-image';

@Component({
  selector: 'app-offer-modal',
  imports: [ApiImage],
  templateUrl: './offer-modal.html',
  styleUrl: './offer-modal.css',
  host: { '(document:keydown.escape)': 'escape()' },
})
export class OfferModal {
  readonly offer = input.required<Offer>();
  readonly closed = output<void>();
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;
  protected readonly statusLabels = APPLICATION_STATUS_LABELS;

  private readonly applications = inject(ApplicationsService);
  private readonly offers = inject(OffersService);
  private readonly dialog = inject(DialogService);
  protected readonly sending = signal(false);
  /** La candidature déjà envoyée à cette offre. */
  protected readonly sent = computed(() => {
    const application = this.offer().application;
    return application && { ...application, date: frenchDate(application.appliedAt.slice(0, 10)) };
  });

  constructor() {
    document.body.style.overflow = 'hidden';
    inject(DestroyRef).onDestroy(() => (document.body.style.overflow = ''));
  }

  protected apply(coverLetter: string): void {
    if (!this.applications.canApply) {
      this.dialog.warning('Les candidatures sont réservées aux comptes inscrits.');
      return;
    }
    this.sending.set(true);
    this.applications.apply(this.offer().id, coverLetter).subscribe({
      next: ({ offerId, appliedAt, status }) => {
        this.sending.set(false);
        this.offers.markApplied(offerId, { appliedAt, status });
        this.dialog.success("Votre candidature a été transmise à l'entreprise.");
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        // 403 : profil trop peu rempli, le participant peut y remédier.
        if (error.status === 403) this.dialog.warning(error.error.message);
        else this.dialog.apiError(error);
      },
    });
  }

  /** Échap ferme d'abord le message affiché par-dessus, sans perdre la lettre saisie. */
  protected escape(): void {
    if (!this.dialog.current()) this.closed.emit();
  }
}
