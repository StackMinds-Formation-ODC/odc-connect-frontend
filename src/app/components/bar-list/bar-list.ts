import { Component, computed, input } from '@angular/core';

export interface Bar {
  label: string;
  value: number;
  /** Précision affichée au survol. */
  hint?: string;
}

/** Barres horizontales d'une seule série ; chaque valeur est écrite au bout de sa barre. */
@Component({
  selector: 'app-bar-list',
  templateUrl: './bar-list.html',
  styleUrl: './bar-list.css',
})
export class BarList {
  readonly items = input.required<Bar[]>();
  /** Message affiché quand il n'y a rien à compter. */
  readonly empty = input('Aucune donnée pour l’instant.');

  protected readonly max = computed(() => Math.max(0, ...this.items().map((item) => item.value)));
}
