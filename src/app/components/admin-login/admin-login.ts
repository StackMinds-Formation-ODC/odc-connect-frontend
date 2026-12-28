import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { apiMessage } from '../../services/registration.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-login.html',
})
export class AdminLogin {
  private readonly dialog = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly session = inject(ApiSessionService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: '',
    password: '',
    remember: false,
  });

  protected submit(): void {
    const { email, password, remember } = this.form.getRawValue();
    if (!email.trim() || !password) {
      this.dialog.warning('Veuillez remplir tous les champs.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+$/.test(email.trim())) {
      this.dialog.warning('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    this.session.login(email.trim(), password, remember, 'admin').subscribe({
      next: ({ role }) => {
        if (role !== 'ADMIN') {
          this.dialog.danger('E-mail ou mot de passe incorrect.');
          return;
        }
        this.auth.logout();
        void this.router.navigateByUrl('/admin');
      },
      error: (error: HttpErrorResponse) => this.dialog.danger(apiMessage(error)),
    });
  }
}
