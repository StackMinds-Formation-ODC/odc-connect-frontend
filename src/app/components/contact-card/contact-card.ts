import { Component } from '@angular/core';
import { CONTACT } from '../../data/contact';

/** Carte « Contactez-nous » de l'espace participant et de l'espace entreprise. */
@Component({
  selector: 'app-contact-card',
  templateUrl: './contact-card.html',
  styleUrl: './contact-card.css',
})
export class ContactCard {
  protected readonly contact = CONTACT;
}
