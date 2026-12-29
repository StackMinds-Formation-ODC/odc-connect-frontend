import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { passwordProblem } from '../../utils/password-change';
import { DialogService } from '../../services/dialog.service';
import { CONSENT_REQUIRED, PrivacyNotice } from '../privacy-notice/privacy-notice';

@Component({
  selector: 'app-company-password',
  imports: [PrivacyNotice, ReactiveFormsModule, RouterLink],
  templateUrl: './company-password.html',
})
export class CompanyPassword {
  private readonly dialog = inject(DialogService);
  private readonly session = inject(ApiSessionService);
  private readonly router = inject(Router);

  protected readonly showPasswords = signal(false);
  protected readonly consent = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    current: '',
    password: '',
    confirmation: '',
  });

  protected submit(): void {
    const { current, password, confirmation } = this.form.getRawValue();
    const problem =
      passwordProblem(current, password, confirmation) || (this.consent() ? '' : CONSENT_REQUIRED);
    if (problem) {
      this.dialog.warning(problem);
      return;
    }
    this.session.changePassword(current, password).subscribe({
      next: () => {
        this.dialog.success('Votre mot de passe a été changé.');
        void this.router.navigateByUrl('/entreprise');
      },
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected logout(): void {
    this.session.logout();
  }
}
