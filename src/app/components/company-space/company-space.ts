import { Component, ViewEncapsulation, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiImage } from '../../directives/api-image';
import { ApiSessionService } from '../../services/api-session.service';
import { CompaniesService } from '../../services/companies.service';
import { DialogService } from '../../services/dialog.service';
import { CompanyOffers } from '../company-offers/company-offers';
import { CompanyProfile } from '../company-profile/company-profile';

/** Page unique de l'espace entreprise ; ses styles sont partagés par les blocs affichés dedans. */
@Component({
  selector: 'app-company-space',
  imports: [RouterLink, ApiImage, CompanyOffers, CompanyProfile],
  templateUrl: './company-space.html',
  styleUrl: './company-space.css',
  encapsulation: ViewEncapsulation.None,
})
export class CompanySpace {
  private readonly dialog = inject(DialogService);
  private readonly session = inject(ApiSessionService);
  private readonly companies = inject(CompaniesService);
  protected readonly company = this.companies.own;
  protected readonly logo = this.companies.ownLogo;
  /** Remplace le logo tant que l'entreprise n'en a pas. */
  protected readonly initials = computed(() =>
    (this.company()?.companyName ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join(''),
  );

  constructor() {
    this.companies.loadOwn().subscribe({ error: (error) => this.dialog.apiError(error) });
  }

  protected logout(): void {
    this.session.logout();
  }
}
