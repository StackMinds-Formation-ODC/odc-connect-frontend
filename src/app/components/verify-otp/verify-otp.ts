import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { formatRemaining, injectNow } from '../../utils/clock';
import { OtpService } from '../../services/otp.service';

@Component({
  selector: 'app-verify-otp',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verify-otp.html',
})
export class VerifyOtp {
  private readonly auth = inject(AuthService);
  private readonly otp = inject(OtpService);
  private readonly router = inject(Router);
  private readonly now = injectNow();

  protected readonly code = new FormControl('', { nonNullable: true });
  protected readonly challenge = signal(this.otp.get('registration'));
  protected readonly done = signal(false);
  private readonly feedback = signal('');

  protected readonly locked = computed(() => this.now() < (this.challenge()?.lockedUntil ?? 0));
  protected readonly expired = computed(() => this.now() >= (this.challenge()?.expiresAt ?? 0));

  protected readonly countdown = computed(() => {
    const challenge = this.challenge();
    if (!challenge) return '';
    if (this.locked()) return `Blocage : ${formatRemaining(challenge.lockedUntil - this.now())}`;
    if (this.expired()) return 'Code expiré';
    return formatRemaining(challenge.expiresAt - this.now());
  });

  protected readonly message = computed(() => {
    if (this.locked())
      return 'Trop de tentatives incorrectes. Réessaie après la période de blocage.';
    if (this.expired()) return 'Ton code a expiré. Demande un nouveau code.';
    return this.feedback();
  });

  protected verify(): void {
    const result = this.otp.verify('registration', this.code.value.trim());
    this.challenge.set(this.otp.get('registration'));

    if (result.status === 'format') {
      this.feedback.set('Veuillez saisir un code valide de 6 chiffres.');
    } else if (result.status === 'wrong') {
      this.feedback.set(`Code incorrect. Tentative ${result.attempts}/3.`);
      this.code.setValue('');
    } else if (result.status === 'locked') {
      this.code.setValue('');
    } else if (result.status === 'ok') {
      if (!this.auth.confirmRegistration()) {
        alert("Compte introuvable. Veuillez recommencer l'inscription.");
        void this.router.navigateByUrl('/inscription');
        return;
      }
      this.otp.clear('registration');
      this.done.set(true);
    }
  }

  protected resend(): void {
    const next = this.otp.renew('registration');
    if (!next) return;
    this.challenge.set(next);
    this.code.setValue('');
    this.feedback.set('Un nouveau code de démonstration a été généré.');
  }
}
