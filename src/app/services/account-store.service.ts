import { Injectable, signal } from '@angular/core';
import { Account } from '../models/account.model';

const ACCOUNT_KEY = 'odcDemoAccount';
const SESSION_KEY = 'odcLoggedIn';

/**
 * Stockage de démonstration (un seul compte, dans le navigateur).
 * À remplacer par des appels à l'API : les mots de passe ne doivent jamais rester côté client.
 */
@Injectable({ providedIn: 'root' })
export class AccountStore {
  private readonly state = signal<Account | null>(this.read());
  readonly account = this.state.asReadonly();

  /** Relit le stockage (le compte peut avoir été modifié dans un autre onglet). */
  reload(): Account | null {
    this.state.set(this.read());
    return this.state();
  }

  save(account: Account): void {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
    this.state.set({ ...account });
  }

  clear(): void {
    localStorage.removeItem(ACCOUNT_KEY);
    this.closeSession();
    this.state.set(null);
  }

  get loggedIn(): boolean {
    return !!(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
  }

  openSession(remember: boolean): void {
    this.closeSession();
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, 'true');
  }

  closeSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  private read(): Account | null {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}
