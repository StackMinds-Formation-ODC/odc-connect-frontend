import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  RESEND_DELAY_MS,
  RegistrationService,
  apiMessage,
} from '../../services/registration.service';
import { formatRemaining, injectNow } from '../../utils/clock';

/** Saisie du code reçu par SMS, affichée sur la page d'inscription. */
@Component({
  selector: 'app-verify-otp',
  imports: [ReactiveFormsModule],
  templateUrl: './verify-otp.html',
  host: { style: 'display: block' },
})
export class VerifyOtp {
  private readonly registration = inject(RegistrationService);
  private readonly router = inject(Router);
  private readonly now = injectNow();

  readonly changeNumber = output<void>();

  protected readonly code = new FormControl('', { nonNullable: true });
  protected readonly state = signal(this.registration.current);
  protected readonly busy = signal(false);
  private readonly feedback = signal('');

  protected readonly expired = computed(() => this.now() >= (this.state()?.expiresAt ?? 0));
  protected readonly countdown = computed(() =>
    this.expired() ? 'Code expiré' : formatRemaining((this.state()?.expiresAt ?? 0) - this.now()),
  );
  protected readonly resendWait = computed(() =>
    Math.max(0, Math.ceil(((this.state()?.sentAt ?? 0) + RESEND_DELAY_MS - this.now()) / 1000)),
  );
  protected readonly message = computed(() =>
    this.expired() ? 'Ton code a expiré. Demande un nouveau code.' : this.feedback(),
  );

  protected verify(): void {
    const code = this.code.value.trim();
    if (!/^\d{6}$/.test(code)) {
      this.feedback.set('Veuillez saisir un code valide de 6 chiffres.');
      return;
    }
    this.busy.set(true);
    this.registration.verifyCode(code).subscribe({
      next: () => void this.router.navigateByUrl('/inscription/profil'),
      error: (error: HttpErrorResponse) => {
        this.feedback.set(apiMessage(error));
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
        this.feedback.set('Un nouveau code a été envoyé.');
        this.busy.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.feedback.set(apiMessage(error));
        this.busy.set(false);
      },
    });
  }
}
