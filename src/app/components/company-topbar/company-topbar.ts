import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiSessionService } from '../../services/api-session.service';

/** Barre du haut des pages de l'espace entreprise ; stylée par `company-space.css`. */
@Component({
  selector: 'app-company-topbar',
  imports: [RouterLink],
  templateUrl: './company-topbar.html',
})
export class CompanyTopbar {
  private readonly session = inject(ApiSessionService);

  protected logout(): void {
    this.session.logout();
  }
}
