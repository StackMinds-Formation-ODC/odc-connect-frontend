import { Routes } from '@angular/router';
import {
  adminGuard,
  companyGuard,
  companyPasswordGuard,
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
      {
        path: 'contact',
        title: 'Contact | ODC Connect',
        loadComponent: () =>
          import('./components/contact-card/contact-card').then((m) => m.ContactCard),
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
    path: 'admin/entreprises',
    title: 'Entreprises | ODC Connect',
    canActivate: [adminGuard],
    data: { section: 'companies' },
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'admin/offres',
    title: 'Offres | ODC Connect',
    canActivate: [adminGuard],
    data: { section: 'offers' },
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'admin/candidatures',
    title: 'Candidatures | ODC Connect',
    canActivate: [adminGuard],
    data: { section: 'applications' },
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'admin/statistiques',
    title: 'Statistiques | ODC Connect',
    canActivate: [adminGuard],
    data: { section: 'statistics' },
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'admin/a-propos',
    title: 'À propos | ODC Connect',
    canActivate: [adminGuard],
    data: { section: 'about' },
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'entreprise',
    title: 'Espace entreprise | ODC Connect',
    canActivate: [companyGuard],
    loadComponent: () =>
      import('./components/company-space/company-space').then((m) => m.CompanySpace),
  },
  {
    path: 'entreprise/contact',
    title: 'Contact | ODC Connect',
    canActivate: [companyGuard],
    loadComponent: () =>
      import('./components/company-contact/company-contact').then((m) => m.CompanyContact),
  },
  {
    path: 'entreprise/candidatures/:id',
    title: 'Candidature | ODC Connect',
    canActivate: [companyGuard],
    loadComponent: () =>
      import('./components/candidate-page/candidate-page').then((m) => m.CandidatePage),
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
        path: 'entreprise/connexion',
        title: 'Connexion entreprise | ODC Connect',
        loadComponent: () =>
          import('./components/company-login/company-login').then((m) => m.CompanyLogin),
        data: {
          theme: 'company',
          heading: 'Recrutez les talents formés par ODC.',
          text: 'Accédez à votre espace entreprise partenaire ODC Connect.',
        },
      },
      {
        path: 'entreprise/nouveau-mot-de-passe',
        title: 'Nouveau mot de passe | ODC Connect',
        canActivate: [companyPasswordGuard],
        loadComponent: () =>
          import('./components/company-password/company-password').then((m) => m.CompanyPassword),
        data: {
          theme: 'company',
          heading: 'Sécurisez votre espace entreprise.',
          text: 'Choisissez un mot de passe que vous seul connaissez.',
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
