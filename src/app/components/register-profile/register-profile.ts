import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccountStore } from '../../services/account-store.service';
import { AuthService } from '../../services/auth.service';
import { RegistrationService, apiMessage } from '../../services/registration.service';
import { DialogService } from '../../services/dialog.service';
import { CONSENT_REQUIRED, PrivacyNotice } from '../privacy-notice/privacy-notice';

/** Étape 3 : les informations du participant, une fois son numéro vérifié. */
@Component({
  selector: 'app-register-profile',
  imports: [PrivacyNotice, ReactiveFormsModule, RouterLink],
  templateUrl: './register-profile.html',
})
export class RegisterProfile {
  private readonly dialog = inject(DialogService);
  private readonly registration = inject(RegistrationService);
  private readonly auth = inject(AuthService);
  private readonly store = inject(AccountStore);
  private readonly router = inject(Router);

  protected readonly phone = this.registration.current?.phone ?? '';
  protected readonly showPassword = signal(false);
  protected readonly sending = signal(false);
  protected readonly done = signal(false);
  protected readonly consent = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    password: '',
    confirmation: '',
  });

  protected submit(): void {
    const { confirmation, ...raw } = this.form.getRawValue();
    const details = {
      ...raw,
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim(),
      bio: raw.bio.trim(),
    };
    const problem = this.check(details, confirmation) || (this.consent() ? '' : CONSENT_REQUIRED);
    if (problem) {
      this.dialog.warning(problem);
      return;
    }

    this.sending.set(true);
    this.registration.register(details).subscribe({
      next: () => {
        // Un ancien compte de démonstration avec ce numéro masquerait le vrai à la connexion.
        if (this.auth.isDemoAccount(this.phone)) this.store.clear();
        this.done.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        // 403 : la vérification du numéro n'est plus valable.
        if (error.status === 403) {
          this.registration.clear();
          this.dialog.danger(apiMessage(error));
          void this.router.navigateByUrl('/inscription');
          return;
        }
        this.dialog.danger(apiMessage(error));
      },
    });
  }

  private check(details: Record<string, string>, confirmation: string): string {
    const { firstName, lastName, email, password } = details;
    if (!firstName || !lastName || !email || !password || !confirmation) {
      return 'Veuillez remplir les champs obligatoires.';
    }
    if (!/^[^\s@]+@[^\s@]+$/.test(email)) return 'Veuillez saisir une adresse e-mail valide.';
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    return password === confirmation ? '' : 'Les mots de passe ne correspondent pas.';
  }
}
