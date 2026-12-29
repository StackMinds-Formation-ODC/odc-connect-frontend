import { Component, computed, input, signal } from '@angular/core';
import { percent } from '../../utils/percent';

export interface Slice {
  label: string;
  value: number;
  /** La couleur suit la catégorie, même quand d'autres sont à zéro. */
  color: string;
}

/** Rayon et épaisseur du trait qui dessine les parts ; le camembert est un trait sans trou. */
const SHAPES = {
  pie: { r: 25, width: 50 },
  donut: { r: 39, width: 22 },
  half: { r: 39, width: 22 },
};

/** Répartition d'un total : camembert, anneau ou demi-anneau, avec sa légende chiffrée. */
@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.html',
  styleUrl: './pie-chart.css',
})
export class PieChart {
  readonly items = input.required<Slice[]>();
  readonly shape = input<keyof typeof SHAPES>('donut');
  /** Chiffre écrit au centre de l'anneau, et ce qu'il désigne. */
  readonly figure = input('');
  readonly caption = input('');
  readonly empty = input('Aucune donnée pour l’instant.');

  protected readonly active = signal<number | null>(null);
  protected readonly total = computed(() =>
    this.items().reduce((total, item) => total + item.value, 0),
  );
  protected readonly stroke = computed(() => SHAPES[this.shape()]);

  /** Chaque part est un arc du cercle, mesuré sur 100 (50 pour le demi-anneau). */
  protected readonly arcs = computed(() => {
    const span = this.shape() === 'half' ? 50 : 100;
    const several = this.items().filter((item) => item.value > 0).length > 1;
    let start = 0;
    return this.items().flatMap((item, index) => {
      if (!item.value) return [];
      const length = (item.value / this.total()) * span;
      const arc = {
        index,
        color: item.color,
        dash: length === 100 ? null : `${Math.max(0.3, length - (several ? 0.6 : 0))} 100`,
        offset: -start,
        title: `${item.label} : ${item.value}, ${this.share(item.value)}`,
      };
      start += length;
      return [arc];
    });
  });

  protected share(value: number): string {
    return percent(value, this.total());
  }
}
