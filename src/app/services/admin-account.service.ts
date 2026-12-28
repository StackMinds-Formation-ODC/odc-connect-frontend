import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

const OWN_ACCOUNT = `${API_URL}/admins/me`;

export interface AdminAccountInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

/** Le nom est absent tant que l'administrateur ne l'a pas saisi. */
export type AdminAccount = Omit<AdminAccountInput, 'firstName' | 'lastName'> & {
  firstName: string | null;
  lastName: string | null;
};

/** Compte de l'administrateur connecté. */
@Injectable({ providedIn: 'root' })
export class AdminAccountService {
  private readonly http = inject(HttpClient);
  private readonly own = signal<AdminAccount | null>(null);

  readonly account = this.own.asReadonly();
  readonly name = computed(() => {
    const { firstName, lastName } = this.own() ?? {};
    return [firstName, lastName].filter(Boolean).join(' ') || 'Administrateur';
  });
  readonly initials = computed(() => {
    const { firstName, lastName } = this.own() ?? {};
    return ((firstName?.[0] ?? '') + (lastName?.[0] ?? '')).toUpperCase() || 'AD';
  });

  load(): Observable<AdminAccount> {
    return this.http.get<AdminAccount>(OWN_ACCOUNT).pipe(tap((account) => this.own.set(account)));
  }

  save(input: AdminAccountInput): Observable<AdminAccount> {
    return this.http
      .put<AdminAccount>(OWN_ACCOUNT, input)
      .pipe(tap((account) => this.own.set(account)));
  }
}
