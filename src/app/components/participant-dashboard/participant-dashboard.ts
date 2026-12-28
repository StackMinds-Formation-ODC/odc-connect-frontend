import { HttpErrorResponse } from '@angular/common/http';
import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { initials } from '../../utils/initials';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-participant-dashboard',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './participant-dashboard.html',
  styleUrl: './participant-dashboard.css',
  encapsulation: ViewEncapsulation.None,
})
export class ParticipantDashboard {
  private readonly dialog = inject(DialogService);
  private readonly profiles = inject(ParticipantProfileService);
  private readonly session = inject(ApiSessionService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly account = this.profiles.profile;
  protected readonly menuOpen = signal(false);
  protected readonly initials = computed(() => {
    const account = this.account();
    return account ? initials(account) : 'P';
  });

  constructor() {
    this.profiles.load().subscribe({ error: (error) => this.fail(error) });
  }

  protected async logout(): Promise<void> {
    const confirmed = await this.dialog.confirm('Voulez-vous vraiment vous déconnecter ?', {
      action: 'Se déconnecter',
    });
    if (!confirmed) return;
    this.leave();
  }

  private fail(error: HttpErrorResponse): void {
    // Un 401 est déjà traité par l'intercepteur (retour à la connexion).
    if (error.status === 401) return;
    this.dialog.apiError(error);
    if (error.status === 403) this.leave();
  }

  private leave(): void {
    this.auth.logout();
    this.session.logout();
    void this.router.navigateByUrl('/connexion');
  }
}
