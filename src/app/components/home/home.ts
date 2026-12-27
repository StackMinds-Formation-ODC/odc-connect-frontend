import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly year = new Date().getFullYear();

  protected readonly contact = {
    address: 'Orange Digital Center, Ouagadougou, Burkina Faso',
    email: 'oiusmane.kiemde@orange.com',
    phone: '+226 67 08 29 09',
  };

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
      text: "Les comptes des participants sont validés par l'équipe Orange Digital Center.",
    },
  ];

  protected readonly steps = [
    {
      title: 'Créez votre compte',
      text: 'Avec votre numéro de téléphone ou votre adresse e-mail.',
    },
    { title: 'Vérifiez votre identité', text: 'Saisissez le code de vérification reçu.' },
    { title: 'Attendez la validation', text: "L'équipe ODC examine et valide votre compte." },
    {
      title: 'Découvrez les offres',
      text: 'Complétez votre profil et consultez les opportunités.',
    },
  ];
}
