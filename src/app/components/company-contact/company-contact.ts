import { Component, ViewEncapsulation } from '@angular/core';
import { CompanyTopbar } from '../company-topbar/company-topbar';
import { ContactCard } from '../contact-card/contact-card';

/** Page Contact de l'espace entreprise. */
@Component({
  selector: 'app-company-contact',
  imports: [CompanyTopbar, ContactCard],
  templateUrl: './company-contact.html',
  styleUrl: '../company-space/company-space.css',
  encapsulation: ViewEncapsulation.None,
})
export class CompanyContact {}
