import { DestroyRef, Signal, inject, signal } from '@angular/core';

/** Heure courante rafraîchie chaque seconde, arrêtée avec le composant. */
export function injectNow(): Signal<number> {
  const now = signal(Date.now());
  const id = setInterval(() => now.set(Date.now()), 1000);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
  return now.asReadonly();
}

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
