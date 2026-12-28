import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OtpService } from '../../services/otp.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly dialog = inject(DialogService);
  private readonly otp = inject(OtpService);
  private readonly router = inject(Router);
  protected readonly identifier = new FormControl('', { nonNullable: true });

  protected submit(): void {
    const value = this.identifier.value.trim();
    if (!value) {
      this.dialog.warning('Veuillez saisir votre adresse e-mail ou téléphone.');
      return;
    }
    const { code } = this.otp.issue('recovery', value);
    this.dialog.success(
      `Votre code de vérification est : ${code}\n\nCe code est valable pendant 5 minutes.`,
      'Maquette ODC Connect',
    );
    void this.router.navigateByUrl('/mot-de-passe-oublie/verification');
  }
}
