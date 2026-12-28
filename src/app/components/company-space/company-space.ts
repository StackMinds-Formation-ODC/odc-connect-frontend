import { Component, ViewEncapsulation, computed, inject } from '@angular/core';
import { ApiImage } from '../../directives/api-image';
import { CompaniesService } from '../../services/companies.service';
import { DialogService } from '../../services/dialog.service';
import { CompanyApplications } from '../company-applications/company-applications';
import { CompanyOffers } from '../company-offers/company-offers';
import { CompanyProfile } from '../company-profile/company-profile';
import { CompanyTopbar } from '../company-topbar/company-topbar';

/** Page unique de l'espace entreprise ; ses styles sont partagés par les blocs affichés dedans. */
@Component({
  selector: 'app-company-space',
  imports: [ApiImage, CompanyApplications, CompanyOffers, CompanyProfile, CompanyTopbar],
  templateUrl: './company-space.html',
  styleUrl: './company-space.css',
  encapsulation: ViewEncapsulation.None,
})
export class CompanySpace {
  private readonly dialog = inject(DialogService);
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
}
