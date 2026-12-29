import { Component, model } from '@angular/core';

export const CONSENT_REQUIRED = 'Veuillez cocher la case de confidentialité pour continuer.';

/** Acceptation demandée à la création du compte et tant que le profil se complète. */
@Component({
  selector: 'app-privacy-notice',
  templateUrl: './privacy-notice.html',
  styleUrl: './privacy-notice.css',
})
export class PrivacyNotice {
  readonly accepted = model(false);

  protected toggle(event: Event): void {
    this.accepted.set((event.target as HTMLInputElement).checked);
  }
}
