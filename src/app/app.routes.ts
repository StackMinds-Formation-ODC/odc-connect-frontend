import { Routes } from '@angular/router';
import {
  adminGuard,
  participantGuard,
  profileGuard,
  recoveryGuard,
  resetGuard,
} from './guards/guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Accueil | ODC Connect',
    loadComponent: () => import('./components/home/home').then((m) => m.Home),
  },
  {
    path: 'participant',
    canActivate: [participantGuard],
    loadComponent: () =>
      import('./components/participant-dashboard/participant-dashboard').then(
        (m) => m.ParticipantDashboard,
      ),
    children: [
      {
        path: '',
        title: 'Mon espace | ODC Connect',
        loadComponent: () =>
          import('./components/participant-home/participant-home').then((m) => m.ParticipantHome),
      },
      {
        path: 'offres',
        title: 'Offres disponibles | ODC Connect',
        loadComponent: () =>
          import('./components/offers-section/offers-section').then((m) => m.OffersSection),
      },
      {
        path: 'candidatures',
        title: 'Mes candidatures | ODC Connect',
        loadComponent: () =>
          import('./components/applications-section/applications-section').then(
            (m) => m.ApplicationsSection,
          ),
      },
    ],
  },
  {
    path: 'admin',
    title: 'Administration | ODC Connect',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: '',
    loadComponent: () => import('./components/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'connexion',
        title: 'Connexion | ODC Connect',
        loadComponent: () => import('./components/login/login').then((m) => m.Login),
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
        path: 'admin/connexion',
        title: 'Connexion administration | ODC Connect',
        loadComponent: () =>
          import('./components/admin-login/admin-login').then((m) => m.AdminLogin),
        data: {
          heading: 'Pilotez la communauté ODC Connect.',
          text: "Validez les comptes, suivez les talents et les entreprises partenaires depuis l'espace d'administration.",
        },
      },
      {
        path: 'inscription',
        title: 'Inscription | ODC Connect',
        loadComponent: () => import('./components/register/register').then((m) => m.Register),
        data: {
          heading: 'Construis ton avenir professionnel.',
          text: 'Rejoins une communauté de talents et découvre les opportunités de nos entreprises partenaires.',
        },
      },
      {
        path: 'inscription/profil',
        title: 'Ton profil | ODC Connect',
        canActivate: [profileGuard],
        loadComponent: () =>
          import('./components/register-profile/register-profile').then((m) => m.RegisterProfile),
        data: {
          heading: 'Construis ton avenir professionnel.',
          text: 'Présente-toi aux entreprises partenaires de la communauté ODC Connect.',
        },
      },
      {
        path: 'mot-de-passe-oublie',
        title: 'Mot de passe oublié | ODC Connect',
        loadComponent: () =>
          import('./components/forgot-password/forgot-password').then((m) => m.ForgotPassword),
        data: {
          heading: 'Retrouvez votre espace professionnel.',
          text: "Quelques étapes suffisent pour récupérer l'accès à votre compte ODC Connect.",
        },
      },
      {
        path: 'mot-de-passe-oublie/verification',
        title: 'Vérification | ODC Connect',
        canActivate: [recoveryGuard],
        loadComponent: () =>
          import('./components/recovery-otp/recovery-otp').then((m) => m.RecoveryOtp),
        data: {
          heading: 'Votre sécurité est notre priorité.',
          text: "Vérifiez votre identité pour retrouver l'accès à votre espace professionnel ODC Connect.",
        },
      },
      {
        path: 'nouveau-mot-de-passe',
        title: 'Nouveau mot de passe | ODC Connect',
        canActivate: [resetGuard],
        loadComponent: () =>
          import('./components/reset-password/reset-password').then((m) => m.ResetPassword),
        data: {
          heading: 'Encore une étape et vous y êtes.',
          text: "Choisissez un nouveau mot de passe pour retrouver l'accès à votre espace ODC Connect.",
        },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
