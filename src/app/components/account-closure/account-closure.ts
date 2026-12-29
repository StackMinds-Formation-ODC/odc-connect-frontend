import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { API_URL } from '../../services/api';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';

/** Résiliation de son compte par un participant ou une entreprise ; rien n'est supprimé. */
@Component({
  selector: 'app-account-closure',
  imports: [ReactiveFormsModule],
  templateUrl: './account-closure.html',
  styleUrl: './account-closure.css',
})
export class AccountClosure {
  private readonly http = inject(HttpClient);
  private readonly session = inject(ApiSessionService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(DialogService);
  private readonly router = inject(Router);

  /** Sans session ouverte par l'API (compte de démonstration), rien à résilier. */
  protected readonly role = this.session.role;
  protected readonly password = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  });
  protected readonly sending = signal(false);

  protected async close(): Promise<void> {
    if (this.password.invalid) {
      this.dialog.warning('Saisissez votre mot de passe pour confirmer.');
      return;
    }
    const confirmed = await this.dialog.confirm(
      'Voulez-vous vraiment résilier votre compte ? Vous ne pourrez plus vous y connecter.',
      { action: 'Résilier', tone: 'danger' },
    );
    if (!confirmed) return;

    const company = this.role === 'RECRUITER';
    const owner = company ? 'recruiters' : 'participants';
    this.sending.set(true);
    this.http
      .post<void>(`${API_URL}/${owner}/me/closure`, { password: this.password.value })
      .subscribe({
        next: () => {
          this.auth.logout();
          this.session.logout();
          void this.router.navigateByUrl(company ? '/entreprise/connexion' : '/connexion');
          this.dialog.success('Votre compte est résilié.');
        },
        error: (error) => {
          this.sending.set(false);
          this.dialog.apiError(error);
        },
      });
  }
}
