import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OtpService } from '../../services/otp.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  private readonly dialog = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly otp = inject(OtpService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly showConfirmation = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    password: '',
    confirmation: '',
  });

  protected submit(): void {
    const { password, confirmation } = this.form.getRawValue();
    if (password.length < 8) {
      this.dialog.warning('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirmation) {
      this.dialog.warning('Les deux mots de passe ne correspondent pas.');
      return;
    }
    const challenge = this.otp.get('recovery');
    if (!challenge?.verified) {
      this.dialog.warning("Veuillez d'abord vérifier votre code OTP.");
      void this.router.navigateByUrl('/mot-de-passe-oublie');
      return;
    }
    this.auth.resetPassword(challenge.destination, password);
    this.otp.clear('recovery');
    this.dialog.success('Votre mot de passe a été réinitialisé avec succès !');
    void this.router.navigateByUrl('/connexion');
  }
}
