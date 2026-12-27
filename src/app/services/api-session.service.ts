import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

const SESSION_KEY = 'odcSession';

export type Role = 'ADMIN' | 'RECRUITER' | 'PARTICIPANT';

/** Page de connexion utilisée : l'administration ou le site. */
export type LoginSpace = 'admin' | 'user';

interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  email: string;
  role: Role;
}

interface Session {
  token: string;
  role: Role;
  expiresAt: number;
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

  /**
   * Aucune session n'est ouverte si le rôle ne correspond pas à la page de connexion,
   * ni pour les recruteurs, qui n'ont pas encore d'espace.
   */
  login(
    identifier: string,
    password: string,
    remember: boolean,
    space: LoginSpace,
  ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, { identifier, password }).pipe(
      tap((response) => {
        this.logout();
        const isAdmin = response.role === 'ADMIN';
        if (response.role === 'RECRUITER' || isAdmin !== (space === 'admin')) return;
        const session: Session = {
          token: response.accessToken,
          role: response.role,
          expiresAt: Date.now() + response.expiresIn * 1000,
        };
        (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
      }),
    );
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  private read(): Session | null {
    const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
    const session: Session | null = raw ? JSON.parse(raw) : null;
    return session && Date.now() < session.expiresAt ? session : null;
  }
}
