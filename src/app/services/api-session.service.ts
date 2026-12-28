import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

const SESSION_KEY = 'odcSession';

export type Role = 'ADMIN' | 'RECRUITER' | 'PARTICIPANT';

/** Page de connexion utilisée : administration, entreprise ou participant. */
export type LoginSpace = 'admin' | 'company' | 'user';

const SPACE_ROLES: Record<LoginSpace, Role> = {
  admin: 'ADMIN',
  company: 'RECRUITER',
  user: 'PARTICIPANT',
};

interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

interface Session {
  token: string;
  role: Role;
  expiresAt: number;
  mustChangePassword?: boolean;
}

/** Session ouverte par l'API. Le serveur reste seul juge des droits. */
@Injectable({ providedIn: 'root' })
export class ApiSessionService {
  private readonly http = inject(HttpClient);

  get token(): string | null {
    return this.read()?.token ?? null;
  }

  get role(): Role | null {
    return this.read()?.role ?? null;
  }

  /** Vrai tant que le mot de passe par défaut n'a pas été changé. */
  get mustChangePassword(): boolean {
    return !!this.read()?.mustChangePassword;
  }

  /** Aucune session n'est ouverte si le rôle ne correspond pas à la page de connexion. */
  login(
    identifier: string,
    password: string,
    remember: boolean,
    space: LoginSpace,
  ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, { identifier, password }).pipe(
      tap((response) => {
        this.logout();
        if (response.role === SPACE_ROLES[space]) this.open(response, remember);
      }),
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<LoginResponse> {
    const remember = !!localStorage.getItem(SESSION_KEY);
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/password`, { currentPassword, newPassword })
      .pipe(tap((response) => this.open(response, remember)));
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  private open(response: LoginResponse, remember: boolean): void {
    const session: Session = {
      token: response.accessToken,
      role: response.role,
      expiresAt: Date.now() + response.expiresIn * 1000,
      mustChangePassword: response.mustChangePassword,
    };
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  }

  private read(): Session | null {
    const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
    const session: Session | null = raw ? JSON.parse(raw) : null;
    return session && Date.now() < session.expiresAt ? session : null;
  }
}
