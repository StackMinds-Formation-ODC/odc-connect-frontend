import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Registration, RegistrationService, apiMessage } from '../../services/registration.service';
import { isPhone, normalizePhone } from '../../utils/phone';
import { VerifyOtp } from '../verify-otp/verify-otp';
import { DialogService } from '../../services/dialog.service';
import { CONSENT_REQUIRED, PrivacyNotice } from '../privacy-notice/privacy-notice';

/** Page 1 sur 2 : le numéro, qui doit figurer dans le vivier ODC, puis le code reçu par SMS. */
@Component({
  selector: 'app-register',
  imports: [PrivacyNotice, ReactiveFormsModule, RouterLink, VerifyOtp],
  templateUrl: './register.html',
})
export class Register {
  private readonly dialog = inject(DialogService);
  private readonly registration = inject(RegistrationService);
  protected readonly phone = new FormControl('', { nonNullable: true });
  protected readonly sending = signal(false);
  protected readonly consent = signal(false);
  /** Vrai tant qu'un code attend d'être saisi (y compris après un rechargement de la page). */
  protected readonly codeSent = signal(!!this.pending());

  protected submit(): void {
    if (!isPhone(this.phone.value)) {
      this.dialog.warning('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (!this.consent()) {
      this.dialog.warning(CONSENT_REQUIRED);
      return;
    }
    const phone = normalizePhone(this.phone.value);
    // Un code encore valable pour ce numéro : inutile d'en redemander un (refusé avant 60 s).
    if (this.pending()?.phone === phone.replace(/^(\+|00)?226(?=\d{8}$)/, '')) {
      this.codeSent.set(true);
      return;
    }
    this.sending.set(true);
    this.registration.requestCode(phone).subscribe({
      next: () => {
        this.sending.set(false);
        this.codeSent.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.dialog.danger(apiMessage(error));
        this.sending.set(false);
      },
    });
  }

  private pending(): Registration | null {
    const current = this.registration.current;
    return current && !current.verificationToken && Date.now() < current.expiresAt ? current : null;
  }
}
