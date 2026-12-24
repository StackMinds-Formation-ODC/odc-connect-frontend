import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountStore } from './account-store';
import { OtpService } from './otp.service';

const redirect = (url: string) => inject(Router).parseUrl(url);

export const participantGuard: CanActivateFn = () => {
  const store = inject(AccountStore);
  return (store.reload()?.status === 'approved' && store.loggedIn) || redirect('/connexion');
};

export const registrationGuard: CanActivateFn = () =>
  !!inject(OtpService).get('registration') || redirect('/inscription');

export const recoveryGuard: CanActivateFn = () =>
  !!inject(OtpService).get('recovery') || redirect('/mot-de-passe-oublie');

export const resetGuard: CanActivateFn = () =>
  !!inject(OtpService).get('recovery')?.verified || redirect('/mot-de-passe-oublie');
