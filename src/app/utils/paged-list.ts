import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, Subject, catchError, debounce, of, switchMap, timer } from 'rxjs';
import { PageResponse } from '../models/page.model';

export const PAGE_SIZE = 20;
/** Attente après la dernière frappe avant d'interroger l'API. */
const SEARCH_DELAY_MS = 300;

/** Paramètres de requête d'une page ; `page` commence à 1 à l'écran, à 0 dans l'API. */
export const pageParams = (page: number) => ({ page: page - 1, size: PAGE_SIZE });

export const emptyPage = <T>(): PageResponse<T> => ({
  content: [],
  page: 0,
  size: PAGE_SIZE,
  totalElements: 0,
  totalPages: 0,
});

/** Liste découpée en pages par le serveur. À créer dans un contexte d'injection. */
export class PagedList<T> {
  private readonly content = signal<readonly T[]>([]);
  private readonly position = signal({ page: 1, totalPages: 1, total: 0 });
  private readonly ready = signal(false);
  private readonly error = signal(false);
  private readonly queries = new Subject<{ page: number; wait: number }>();

  /** Lignes de la page affichée. */
  readonly items = this.content.asReadonly();
  readonly loaded = this.ready.asReadonly();
  readonly failed = this.error.asReadonly();
  readonly page = () => this.position().page;
  readonly totalPages = () => this.position().totalPages;
  /** Nombre de lignes, toutes pages confondues. */
  readonly total = () => this.position().total;

  constructor(
    fetch: (page: number) => Observable<PageResponse<T>>,
    onError?: (error: HttpErrorResponse) => void,
  ) {
    this.queries
      .pipe(
        debounce(({ wait }) => (wait ? timer(wait) : of(0))),
        // switchMap : une réponse tardive n'écrase pas celle d'une demande plus récente.
        switchMap(({ page }) =>
          fetch(page).pipe(
            catchError((error: HttpErrorResponse) => {
              this.error.set(true);
              onError?.(error);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        // La page demandée n'existe plus (sa dernière ligne est partie) : on recule.
        if (!result.content.length && result.page > 0) {
          this.goTo(Math.max(1, result.totalPages));
          return;
        }
        this.content.set(result.content);
        this.position.set({
          page: result.page + 1,
          totalPages: Math.max(1, result.totalPages),
          total: result.totalElements,
        });
        this.ready.set(true);
      });
  }

  goTo(page: number): void {
    this.error.set(false);
    this.queries.next({ page, wait: 0 });
  }

  reload(): void {
    this.goTo(this.page());
  }

  /** Nouvelle recherche : retour à la première page, une fois la frappe terminée. */
  search(): void {
    this.error.set(false);
    this.queries.next({ page: 1, wait: SEARCH_DELAY_MS });
  }

  /** Vide la liste avant de la redemander (changement d'écran ou de compte). */
  reset(): void {
    this.content.set([]);
    this.position.set({ page: 1, totalPages: 1, total: 0 });
    this.ready.set(false);
    this.goTo(1);
  }

  /** Modifie sur place des lignes déjà affichées. */
  patch(change: (item: T) => T): void {
    this.content.update((items) => items.map(change));
  }
}
