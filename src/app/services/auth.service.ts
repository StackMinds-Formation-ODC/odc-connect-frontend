import { Injectable, inject } from '@angular/core';
import { AccountStore } from './account-store.service';
import { Account, AccountStatus } from '../models/account.model';
import { normalizePhone } from '../utils/phone';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

const STATUS_MESSAGES: Record<Exclude<AccountStatus, 'approved'>, string> = {
  pending: 'Votre compte est en attente de validation par ODC.',
  unverified: "Veuillez d'abord vérifier votre numéro ou adresse e-mail avec le code OTP.",
  rejected: "Votre compte a été refusé par l'administration ODC.",
  suspended: 'Votre compte est suspendu. Veuillez contacter ODC.',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly store = inject(AccountStore);

  /** Renvoie `null` si la connexion réussit, sinon le message à afficher. */
  login(identifier: string, password: string, remember: boolean): string | null {
    const account = this.store.reload();
    if (!account) return "Aucun compte trouvé. Veuillez d'abord vous inscrire.";
    if (!this.matches(account, identifier)) return 'Identifiant ou mot de passe incorrect.';

    const now = Date.now();
    if (account.blockedUntil && now < account.blockedUntil) {
      const minutes = Math.ceil((account.blockedUntil - now) / 60000);
      return `Compte temporairement bloqué. Réessayez dans ${minutes} minute(s).`;
    }
    if (account.blockedUntil) {
      account.failedAttempts = 0;
      account.blockedUntil = 0;
    }

    if (account.password !== password) {
      account.failedAttempts = (account.failedAttempts || 0) + 1;
      const locked = account.failedAttempts >= MAX_LOGIN_ATTEMPTS;
      if (locked) account.blockedUntil = now + LOCK_MS;
      this.store.save(account);
      return locked
        ? 'Trop de tentatives incorrectes. Votre compte est bloqué pendant 15 minutes.'
        : `Mot de passe incorrect. Tentative ${account.failedAttempts}/${MAX_LOGIN_ATTEMPTS}.`;
    }

    if (account.status !== 'approved') {
      return (
        STATUS_MESSAGES[account.status] ?? "Statut du compte inconnu. Contactez l'administration."
      );
    }

    this.store.save({ ...account, failedAttempts: 0, blockedUntil: 0 });
    this.store.openSession(remember);
    return null;
  }

  /** Vrai si l'identifiant est celui du compte de démonstration enregistré dans ce navigateur. */
  isDemoAccount(identifier: string): boolean {
    const account = this.store.reload();
    return !!account && this.matches(account, identifier);
  }

  logout(): void {
    this.store.closeSession();
  }

  /** Renvoie `false` si un compte utilise déjà ces coordonnées. */
  register(
    data: Pick<Account, 'firstName' | 'lastName' | 'phone' | 'email' | 'password'>,
  ): boolean {
    const existing = this.store.reload();
    if (
      existing &&
      ((data.email && existing.email === data.email) ||
        (data.phone && existing.phone === data.phone))
    ) {
      return false;
    }
    this.store.closeSession();
    this.store.save({
      ...data,
      role: 'participant',
      status: 'unverified',
      failedAttempts: 0,
      blockedUntil: 0,
    });
    return true;
  }

  confirmRegistration(): boolean {
    const account = this.store.reload();
    if (!account) return false;
    this.store.save({ ...account, status: 'pending' });
    return true;
  }

  resetPassword(identifier: string, password: string): void {
    const account = this.store.reload();
    if (account && this.matches(account, identifier)) {
      this.store.save({ ...account, password, failedAttempts: 0, blockedUntil: 0 });
    }
  }

  private matches(account: Account, identifier: string): boolean {
    return (
      (!!account.email && account.email.toLowerCase() === identifier.toLowerCase()) ||
      (!!account.phone && normalizePhone(account.phone) === normalizePhone(identifier))
    );
  }
}
