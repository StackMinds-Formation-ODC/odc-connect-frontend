import { Routes } from '@angular/router';
import { participantGuard, recoveryGuard, registrationGuard, resetGuard } from './core/guards';

export const routes: Routes = [
  {
    path: 'participant',
    title: 'Mon espace | ODC Connect',
    canActivate: [participantGuard],
    loadComponent: () => import('./participant/dashboard').then((m) => m.ParticipantDashboard),
  },
  {
    // La maquette ne prévoit pas de connexion administrateur : route à protéger avec l'API.
    path: 'admin',
    title: 'Administration | ODC Connect',
    loadComponent: () => import('./admin/dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: '',
    loadComponent: () => import('./auth/auth-layout').then((m) => m.AuthLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'connexion' },
      {
        path: 'connexion',
        title: 'Connexion | ODC Connect',
        loadComponent: () => import('./auth/login').then((m) => m.Login),
        data: {
          heading: 'Vos compétences méritent les bonnes opportunités.',
          text: "Un réseau de talents, d'entreprises partenaires et d'offres professionnelles, porté par Orange Digital Center.",
          points: [
            'Des offres adaptées à votre profil',
            "Un réseau d'entreprises partenaires",
            'Un parcours professionnel valorisé',
          ],
        },
      },
      {
        path: 'inscription',
        title: 'Inscription | ODC Connect',
        loadComponent: () => import('./auth/register').then((m) => m.Register),
        data: {
          heading: 'Construis ton avenir professionnel.',
          text: 'Rejoins une communauté de talents et découvre les opportunités de nos entreprises partenaires.',
        },
      },
      {
        path: 'verification',
        title: 'Vérification du compte | ODC Connect',
        canActivate: [registrationGuard],
        loadComponent: () => import('./auth/verify-otp').then((m) => m.VerifyOtp),
        data: {
          heading: 'Chaque opportunité commence par une connexion.',
          text: 'Vérifie ton identité pour poursuivre ton inscription et rejoindre la communauté ODC Connect.',
        },
      },
      {
        path: 'mot-de-passe-oublie',
        title: 'Mot de passe oublié | ODC Connect',
        loadComponent: () => import('./auth/forgot-password').then((m) => m.ForgotPassword),
        data: {
          heading: 'Retrouvez votre espace professionnel.',
          text: "Quelques étapes suffisent pour récupérer l'accès à votre compte ODC Connect.",
        },
      },
      {
        path: 'mot-de-passe-oublie/verification',
        title: 'Vérification | ODC Connect',
        canActivate: [recoveryGuard],
        loadComponent: () => import('./auth/recovery-otp').then((m) => m.RecoveryOtp),
        data: {
          heading: 'Votre sécurité est notre priorité.',
          text: "Vérifiez votre identité pour retrouver l'accès à votre espace professionnel ODC Connect.",
        },
      },
      {
        path: 'nouveau-mot-de-passe',
        title: 'Nouveau mot de passe | ODC Connect',
        canActivate: [resetGuard],
        loadComponent: () => import('./auth/reset-password').then((m) => m.ResetPassword),
        data: {
          heading: 'Encore une étape et vous y êtes.',
          text: "Choisissez un nouveau mot de passe pour retrouver l'accès à votre espace ODC Connect.",
        },
      },
    ],
  },
  { path: '**', redirectTo: 'connexion' },
];
