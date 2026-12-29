import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../data/contact';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly year = new Date().getFullYear();

  protected readonly contact = CONTACT;

  protected readonly features = [
    {
      icon: 'fa-briefcase',
      title: 'Des offres professionnelles',
      text: 'Emplois, stages et missions proposés par des entreprises partenaires, dans plusieurs domaines.',
    },
    {
      icon: 'fa-user-check',
      title: 'Un profil qui vous valorise',
      text: 'Présentez votre parcours et vos compétences pour accéder aux opportunités qui vous correspondent.',
    },
    {
      icon: 'fa-handshake',
      title: 'Un réseau de confiance',
      text: "L'inscription est réservée aux numéros connus de l'Orange Digital Center.",
    },
  ];

  protected readonly steps = [
    {
      title: 'Créez votre compte',
      text: 'Avec votre numéro de téléphone connu d’ODC.',
    },
    { title: 'Vérifiez votre identité', text: 'Saisissez le code de vérification reçu.' },
    {
      title: 'Découvrez les offres',
      text: 'Complétez votre profil et consultez les opportunités.',
    },
  ];
}
