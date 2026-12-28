import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountStore } from '../services/account-store.service';
import { ApiSessionService } from '../services/api-session.service';
import { OtpService } from '../services/otp.service';
import { RegistrationService } from '../services/registration.service';

const redirect = (url: string) => inject(Router).parseUrl(url);

export const participantGuard: CanActivateFn = () => {
  const store = inject(AccountStore);
  const demo = store.reload()?.status === 'approved' && store.loggedIn;
  return inject(ApiSessionService).role === 'PARTICIPANT' || demo || redirect('/connexion');
};

export const adminGuard: CanActivateFn = () =>
  inject(ApiSessionService).role === 'ADMIN' || redirect('/admin/connexion');

export const companyGuard: CanActivateFn = () => {
  const session = inject(ApiSessionService);
  if (session.role !== 'RECRUITER') return redirect('/entreprise/connexion');
  return !session.mustChangePassword || redirect('/entreprise/nouveau-mot-de-passe');
};

/** Réservé à la première connexion : ensuite, le mot de passe se change dans l'espace entreprise. */
export const companyPasswordGuard: CanActivateFn = () => {
  const session = inject(ApiSessionService);
  if (session.role !== 'RECRUITER') return redirect('/entreprise/connexion');
  return session.mustChangePassword || redirect('/entreprise');
};

export const profileGuard: CanActivateFn = () =>
  !!inject(RegistrationService).current?.verificationToken || redirect('/inscription');

export const recoveryGuard: CanActivateFn = () =>
  !!inject(OtpService).get('recovery') || redirect('/mot-de-passe-oublie');

export const resetGuard: CanActivateFn = () =>
  !!inject(OtpService).get('recovery')?.verified || redirect('/mot-de-passe-oublie');
