import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, output, signal, untracked } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  RESEND_DELAY_MS,
  RegistrationService,
  apiMessage,
} from '../../services/registration.service';
import { formatRemaining, injectNow } from '../../utils/clock';
import { DialogService } from '../../services/dialog.service';

/** Saisie du code reçu par SMS, affichée sur la page d'inscription. */
@Component({
  selector: 'app-verify-otp',
  imports: [ReactiveFormsModule],
  templateUrl: './verify-otp.html',
  host: { style: 'display: block' },
})
export class VerifyOtp {
  private readonly dialog = inject(DialogService);
  private readonly registration = inject(RegistrationService);
  private readonly router = inject(Router);
  private readonly now = injectNow();

  readonly changeNumber = output<void>();

  protected readonly code = new FormControl('', { nonNullable: true });
  protected readonly state = signal(this.registration.current);
  protected readonly busy = signal(false);

  protected readonly expired = computed(() => this.now() >= (this.state()?.expiresAt ?? 0));
  protected readonly countdown = computed(() =>
    this.expired() ? 'Code expiré' : formatRemaining((this.state()?.expiresAt ?? 0) - this.now()),
  );
  protected readonly resendWait = computed(() =>
    Math.max(0, Math.ceil(((this.state()?.sentAt ?? 0) + RESEND_DELAY_MS - this.now()) / 1000)),
  );

  constructor() {
    effect(() => {
      if (!this.expired()) return;
      untracked(() => this.dialog.warning('Ton code a expiré. Demande un nouveau code.'));
    });
  }

  protected verify(): void {
    const code = this.code.value.trim();
    if (!/^\d{6}$/.test(code)) {
      this.dialog.warning('Veuillez saisir un code valide de 6 chiffres.');
      return;
    }
    this.busy.set(true);
    this.registration.verifyCode(code).subscribe({
      next: () => void this.router.navigateByUrl('/inscription/profil'),
      error: (error: HttpErrorResponse) => {
        this.dialog.danger(apiMessage(error));
        this.code.setValue('');
        this.busy.set(false);
      },
    });
  }

  protected resend(): void {
    this.busy.set(true);
    this.registration.requestCode(this.state()!.phone).subscribe({
      next: () => {
        this.state.set(this.registration.current);
        this.code.setValue('');
        this.dialog.success('Un nouveau code a été envoyé.');
        this.busy.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.dialog.danger(apiMessage(error));
        this.busy.set(false);
      },
    });
  }
}
