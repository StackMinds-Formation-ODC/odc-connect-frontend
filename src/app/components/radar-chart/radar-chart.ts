import { Component, computed, input } from '@angular/core';
import { Series } from '../line-chart/line-chart';

const CENTER = { x: 260, y: 160 };
const RADIUS = 110;
const RINGS = 4;

/** Comparaison de parts (en %) sur plusieurs critères, avec le tableau équivalent. */
@Component({
  selector: 'app-radar-chart',
  templateUrl: './radar-chart.html',
  styleUrl: './radar-chart.css',
})
export class RadarChart {
  /** Un rayon par critère ; `values` de chaque série suit cet ordre. */
  readonly axes = input.required<string[]>();
  readonly series = input.required<Series[]>();
  readonly empty = input('Aucune donnée pour l’instant.');

  /** Bord du radar : la plus grande part, arrondie à la dizaine au-dessus. */
  protected readonly top = computed(() => {
    const max = Math.max(0, ...this.series().flatMap((series) => series.values));
    return Math.max(10, Math.ceil(max / 10) * 10);
  });

  protected readonly rings = computed(() =>
    Array.from({ length: RINGS }, (_, ring) => {
      const share = (ring + 1) / RINGS;
      return {
        points: this.polygon(this.axes().map(() => share)),
        label: `${Math.round(share * this.top())} %`,
        y: CENTER.y - share * RADIUS,
      };
    }),
  );

  protected readonly spokes = computed(() =>
    this.axes().map((name, index) => {
      const end = this.point(index, 1);
      const label = this.point(index, 1.2);
      const side = Math.round(label.x - CENTER.x);
      return {
        name,
        short: name.length > 18 ? `${name.slice(0, 17)}…` : name,
        x: end.x,
        y: end.y,
        labelX: label.x,
        labelY: label.y + 4,
        anchor: side > 4 ? 'start' : side < -4 ? 'end' : 'middle',
      };
    }),
  );

  protected readonly shapes = computed(() =>
    this.series().map((series) => ({
      name: series.name,
      color: series.color,
      points: this.polygon(series.values.map((value) => value / this.top())),
      dots: series.values.map((value, index) => ({
        ...this.point(index, value / this.top()),
        title: `${this.axes()[index]} · ${series.name} : ${value} %`,
      })),
    })),
  );

  protected readonly center = CENTER;

  private point(index: number, share: number): { x: number; y: number } {
    const angle = (index / this.axes().length) * 2 * Math.PI - Math.PI / 2;
    return {
      x: CENTER.x + Math.cos(angle) * RADIUS * share,
      y: CENTER.y + Math.sin(angle) * RADIUS * share,
    };
  }

  private polygon(shares: number[]): string {
    return shares
      .map((share, index) => this.point(index, share))
      .map(({ x, y }) => `${x},${y}`)
      .join(' ');
  }
}
