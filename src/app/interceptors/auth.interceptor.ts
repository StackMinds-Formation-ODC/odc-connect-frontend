import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../services/api';
import { ApiSessionService } from '../services/api-session.service';

/** Ajoute le jeton aux appels de l'API et renvoie à la connexion s'il n'est plus accepté. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(ApiSessionService);
  const router = inject(Router);
  const token = session.token;
  if (!token || !request.url.startsWith(API_URL) || request.url.endsWith('/auth/login')) {
    return next(request);
  }
  // Lu avant l'envoi : quand plusieurs requêtes sont refusées, la première ferme déjà la session.
  const role = session.role;
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        const loginUrl =
          role === 'ADMIN'
            ? '/admin/connexion'
            : role === 'RECRUITER'
              ? '/entreprise/connexion'
              : '/connexion';
        session.logout();
        void router.navigateByUrl(loginUrl);
      }
      return throwError(() => error);
    }),
  );
};
