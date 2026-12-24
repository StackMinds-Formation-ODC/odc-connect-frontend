import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AccountStore } from '../core/account-store';
import { AuthService } from '../core/auth.service';
import { initials } from '../core/models';
import { OffersService } from '../core/offers.service';
import { OffersSection } from './offers-section';
import { ProfileSection } from './profile-section';

@Component({
  selector: 'app-participant-dashboard',
  imports: [ProfileSection, OffersSection],
  templateUrl: './dashboard.html',
  styleUrl: './participant.css',
  encapsulation: ViewEncapsulation.None,
})
export class ParticipantDashboard {
  private readonly store = inject(AccountStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly account = this.store.account;
  protected readonly offers = inject(OffersService).offers;
  protected readonly menuOpen = signal(false);
  protected readonly initials = computed(() => {
    const account = this.account();
    return account ? initials(account) : 'P';
  });

  protected goTo(event: Event, id?: string): void {
    // Avec <base href="/">, un lien « #id » rechargerait l'accueil.
    event.preventDefault();
    this.menuOpen.set(false);
    if (id) document.getElementById(id)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  protected logout(): void {
    if (!confirm('Voulez-vous vraiment vous déconnecter ?')) return;
    this.auth.logout();
    void this.router.navigateByUrl('/connexion');
  }
}
