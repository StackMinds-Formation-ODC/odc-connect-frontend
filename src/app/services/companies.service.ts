import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { PageResponse } from '../models/page.model';
import { pageParams } from '../utils/paged-list';
import { API_URL } from './api';

export interface Company {
  id: number;
  companyName: string;
  email: string;
  phone: string;
  sector: string | null;
  website: string | null;
  companyLogo: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  mustChangePassword: boolean;
  freelanceAllowed: boolean;
  createdAt: string;
}

export interface NewCompany {
  companyName: string;
  phone: string;
  /** Vide : le serveur compose « nomdelentreprise@gmail.com ». */
  email: string;
  sector: string;
}

/** Ce que l'entreprise modifie elle-même ; son nom est fixé par l'administrateur. */
export interface CompanyUpdate {
  email: string;
  phone: string;
  sector: string;
  website: string;
}

const ME = `${API_URL}/recruiters/me`;

@Injectable({ providedIn: 'root' })
export class CompaniesService {
  private readonly http = inject(HttpClient);

  list(page: number): Observable<PageResponse<Company>> {
    return this.http.get<PageResponse<Company>>(`${API_URL}/recruiters`, {
      params: pageParams(page),
    });
  }

  create(company: NewCompany): Observable<Company> {
    return this.http.post<Company>(`${API_URL}/recruiters`, company);
  }

  /** Révoque (`false`) ou rétablit (`true`) l'accès d'une entreprise. */
  setAccess(id: number, allowed: boolean): Observable<unknown> {
    const status: Company['status'] = allowed ? 'APPROVED' : 'SUSPENDED';
    return this.http.patch(`${API_URL}/admins/users/${id}/status`, { status });
  }

  private readonly current = signal<Company | null>(null);
  /** Compte de l'entreprise connectée, partagé par les pages de son espace. */
  readonly own = this.current.asReadonly();
  readonly ownLogo = computed(() => {
    const logo = this.current()?.companyLogo;
    // Le nom du fichier change avec le logo : il force son rechargement.
    return logo ? `${ME}/logo?v=${logo}` : null;
  });

  loadOwn(): Observable<Company> {
    this.current.set(null);
    return this.keep(this.http.get<Company>(ME));
  }

  updateOwn(details: CompanyUpdate): Observable<Company> {
    return this.keep(this.http.put<Company>(ME, details));
  }

  uploadLogo(file: File): Observable<Company> {
    const body = new FormData();
    body.append('file', file);
    return this.keep(this.http.put<Company>(`${ME}/logo`, body));
  }

  removeLogo(): Observable<Company> {
    return this.keep(this.http.delete<Company>(`${ME}/logo`));
  }

  private keep(request: Observable<Company>): Observable<Company> {
    return request.pipe(tap((company) => this.current.set(company)));
  }
}
