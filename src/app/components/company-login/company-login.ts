import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { apiMessage } from '../../services/registration.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-company-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './company-login.html',
})
export class CompanyLogin {
  private readonly dialog = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly session = inject(ApiSessionService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    identifier: '',
    password: '',
    remember: false,
  });

  protected submit(): void {
    const { identifier, password, remember } = this.form.getRawValue();
    if (!identifier.trim() || !password) {
      this.dialog.warning('Veuillez remplir tous les champs.');
      return;
    }
    this.session.login(identifier.trim(), password, remember, 'company').subscribe({
      next: ({ role, mustChangePassword }) => {
        // Cette page est réservée aux entreprises : on ne dit rien de plus qu'un échec.
        if (role !== 'RECRUITER') {
          this.dialog.danger('Identifiant ou mot de passe incorrect.');
          return;
        }
        this.auth.logout();
        void this.router.navigateByUrl(
          mustChangePassword ? '/entreprise/nouveau-mot-de-passe' : '/entreprise',
        );
      },
      error: (error: HttpErrorResponse) => this.dialog.danger(apiMessage(error)),
    });
  }
}
