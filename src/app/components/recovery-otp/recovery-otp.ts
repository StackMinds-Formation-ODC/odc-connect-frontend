import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { formatRemaining, injectNow } from '../../utils/clock';
import { OtpService } from '../../services/otp.service';

@Component({
  selector: 'app-recovery-otp',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './recovery-otp.html',
})
export class RecoveryOtp {
  private readonly otp = inject(OtpService);
  private readonly router = inject(Router);
  private readonly now = injectNow();
  private redirectTimer?: ReturnType<typeof setTimeout>;

  protected readonly code = new FormControl('', { nonNullable: true });
  protected readonly challenge = signal(this.otp.get('recovery'));
  protected readonly feedback = signal({ text: '', success: false });
  protected readonly expired = computed(() => this.now() >= (this.challenge()?.expiresAt ?? 0));
  protected readonly countdown = computed(() =>
    this.expired() ? 'Expiré' : formatRemaining((this.challenge()?.expiresAt ?? 0) - this.now()),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.redirectTimer));
  }

  protected verify(): void {
    const result = this.otp.verify('recovery', this.code.value.trim());
    this.challenge.set(this.otp.get('recovery'));

    switch (result.status) {
      case 'ok':
        this.feedback.set({ text: 'Code vérifié avec succès !', success: true });
        this.redirectTimer = setTimeout(
          () => void this.router.navigateByUrl('/nouveau-mot-de-passe'),
          1000,
        );
        return;
      case 'format':
        this.fail('Veuillez saisir un code à 6 chiffres.');
        return;
      case 'expired':
        this.fail('Code expiré. Demandez un nouveau code.');
        return;
      case 'locked':
        this.fail(`Trop de tentatives. Réessayez dans ${this.lockMinutes()} minute(s).`);
        break;
      case 'wrong':
        this.fail(`Code incorrect. Tentative ${result.attempts} sur 3.`);
        break;
    }
    this.code.setValue('');
  }

  protected resend(): void {
    const next = this.otp.renew('recovery');
    if (!next) {
      this.fail(`Trop de tentatives. Réessayez dans ${this.lockMinutes()} minute(s).`);
      return;
    }
    this.challenge.set(next);
    this.code.setValue('');
    this.feedback.set({ text: 'Un nouveau code a été généré.', success: true });
    alert(`Maquette ODC Connect\n\nVotre nouveau code est : ${next.code}`);
  }

  private fail(text: string): void {
    this.feedback.set({ text, success: false });
  }

  private lockMinutes(): number {
    return Math.ceil(((this.challenge()?.lockedUntil ?? 0) - Date.now()) / 60000);
  }
}
