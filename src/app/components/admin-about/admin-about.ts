import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { version } from '../../../../package.json';
import { VersionService } from '../../services/version.service';

/** Présentation de la plateforme et de ses règles. */
@Component({
  selector: 'app-admin-about',
  templateUrl: './admin-about.html',
  styleUrl: './admin-about.css',
})
export class AdminAbout {
  protected readonly appVersion = version;
  /** Vide tant que le serveur n'a pas répondu, ou s'il ne répond pas. */
  protected readonly serverVersion = toSignal(
    inject(VersionService)
      .server()
      .pipe(catchError(() => of(''))),
    { initialValue: '' },
  );

  protected readonly roles = [
    {
      icon: 'fa-user-graduate',
      title: 'Participant',
      points: [
        'S’inscrit avec son numéro connu d’ODC',
        'Complète son profil : photo, CV, compétences, expériences, formations, projets, langues',
        'Consulte les offres publiées, postule et suit ses candidatures',
      ],
    },
    {
      icon: 'fa-building',
      title: 'Entreprise partenaire',
      points: [
        'Reçoit son compte de l’administrateur',
        'Dépose ses offres, avec une affiche et jusqu’à 10 compétences',
        'Consulte le profil de ses candidats, les convoque et répond',
      ],
    },
    {
      icon: 'fa-user-shield',
      title: 'Administrateur ODC',
      points: [
        'Crée les comptes entreprise',
        'Publie, refuse ou retire les offres',
        'Suit les participants, les candidatures et les statistiques',
      ],
    },
  ];

  protected readonly steps = [
    {
      title: 'Inscription',
      text: 'Le participant saisit un numéro présent dans le vivier ODC, puis le code de vérification.',
    },
    { title: 'Profil', text: 'Il complète son profil. Il faut au moins 50 % pour postuler.' },
    {
      title: 'Offre',
      text: 'L’entreprise dépose une offre. L’administrateur la publie ou la refuse avec un motif.',
    },
    {
      title: 'Candidature',
      text: 'Le participant postule. La candidature passe par : envoyée, consultée, présélectionnée, puis acceptée ou refusée.',
    },
  ];

  protected readonly rules = [
    'Un numéro du vivier ne sert qu’à un seul compte.',
    'Les comptes sont actifs dès l’inscription ; l’administrateur peut révoquer puis rétablir un accès.',
    'Une offre n’est visible des participants qu’après validation, et toute modification la renvoie en validation.',
    'Une offre est retirée automatiquement après sa date limite.',
    'Les offres freelance sont réservées à Orange Digital Center.',
    'Un compte entreprise change son mot de passe à la première connexion.',
  ];

  protected readonly contact = {
    address: 'Orange Digital Center, Ouagadougou, Burkina Faso',
    email: 'ousmane.kiemde@orange.com',
    phone: '+226 67 08 29 09',
  };
}
