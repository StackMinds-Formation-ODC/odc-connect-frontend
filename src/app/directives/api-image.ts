import { HttpClient } from '@angular/common/http';
import { Directive, computed, effect, inject, input, signal } from '@angular/core';

/** Image protégée par l'API : une balise `img` n'envoie pas le jeton, on la télécharge donc ici. */
@Directive({ selector: 'img[appApiImage]', host: { '[src]': 'source()' } })
export class ApiImage {
  /** Adresse dans l'API ; absente : `fallback` est affichée. */
  readonly url = input<string | null | undefined>(null, { alias: 'appApiImage' });
  readonly fallback = input('');

  private readonly loaded = signal<string | null>(null);
  protected readonly source = computed(() => this.loaded() ?? this.fallback());

  constructor() {
    const http = inject(HttpClient);
    effect((onCleanup) => {
      const url = this.url();
      this.loaded.set(null);
      if (!url) return;
      let local = '';
      const request = http.get(url, { responseType: 'blob' }).subscribe({
        next: (blob) => this.loaded.set((local = URL.createObjectURL(blob))),
        // Image illisible : l'image de remplacement reste affichée.
        error: () => undefined,
      });
      onCleanup(() => {
        request.unsubscribe();
        if (local) URL.revokeObjectURL(local);
      });
    });
  }
}
