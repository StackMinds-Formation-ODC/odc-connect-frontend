import { HttpErrorResponse } from '@angular/common/http';
import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';
import { AuthService } from '../../services/auth.service';
import { initials } from '../../utils/initials';
import { OffersService } from '../../services/offers.service';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { OffersSection } from '../offers-section/offers-section';
import { ProfileSection } from '../profile-section/profile-section';

@Component({
  selector: 'app-participant-dashboard',
  imports: [ProfileSection, OffersSection],
  templateUrl: './participant-dashboard.html',
  styleUrl: './participant-dashboard.css',
  encapsulation: ViewEncapsulation.None,
})
export class ParticipantDashboard {
  private readonly profiles = inject(ParticipantProfileService);
  private readonly session = inject(ApiSessionService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly account = this.profiles.profile;
  protected readonly offers = inject(OffersService).offers;
  protected readonly menuOpen = signal(false);
  protected readonly initials = computed(() => {
    const account = this.account();
    return account ? initials(account) : 'P';
  });

  constructor() {
    this.profiles.load().subscribe({ error: (error) => this.fail(error) });
  }

  protected goTo(event: Event, id?: string): void {
    // Avec <base href="/">, un lien « #id » rechargerait l'accueil.
    event.preventDefault();
    this.menuOpen.set(false);
    if (id) document.getElementById(id)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  protected logout(): void {
    if (!confirm('Voulez-vous vraiment vous déconnecter ?')) return;
    this.leave();
  }

  private fail(error: HttpErrorResponse): void {
    // Un 401 est déjà traité par l'intercepteur (retour à la connexion).
    if (error.status === 401) return;
    alert((error.status && error.error?.message) || 'Serveur injoignable. Réessayez plus tard.');
    if (error.status === 403) this.leave();
  }

  private leave(): void {
    this.auth.logout();
    this.session.logout();
    void this.router.navigateByUrl('/connexion');
  }
}
