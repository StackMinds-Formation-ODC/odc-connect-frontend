import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { apiMessage } from '../../services/registration.service';
import { isPhone, normalizePhone } from '../../utils/phone';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  private readonly dialog = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly session = inject(ApiSessionService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    phone: '',
    password: '',
    remember: false,
  });

  protected submit(): void {
    const { phone, password, remember } = this.form.getRawValue();
    if (!phone.trim() || !password) {
      this.dialog.warning('Veuillez remplir tous les champs.');
      return;
    }
    if (!isPhone(phone)) {
      this.dialog.warning('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    const identifier = normalizePhone(phone);
    // Le compte de démonstration reste local ; les autres passent par l'API.
    if (this.auth.isDemoAccount(identifier)) {
      const error = this.auth.login(identifier, password, remember);
      if (error) {
        this.dialog.danger(error);
        return;
      }
      this.session.logout();
      void this.router.navigateByUrl('/participant');
      return;
    }
    this.loginWithApi(identifier, password, remember);
  }

  private loginWithApi(phone: string, password: string, remember: boolean): void {
    this.session.login(phone, password, remember, 'user').subscribe({
      next: ({ role }) => {
        if (role === 'RECRUITER') {
          this.dialog.warning(
            'Les entreprises se connectent depuis leur propre page : Espace entreprise.',
          );
          return;
        }
        // L'administration a sa propre page : ici, on ne dit rien de plus qu'un échec.
        if (role === 'ADMIN') {
          this.dialog.danger('Numéro ou mot de passe incorrect.');
          return;
        }
        this.auth.logout();
        void this.router.navigateByUrl('/participant');
      },
      error: (error: HttpErrorResponse) => this.dialog.danger(apiMessage(error)),
    });
  }
}
