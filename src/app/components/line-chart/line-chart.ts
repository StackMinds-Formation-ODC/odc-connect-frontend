import { Component, computed, input } from '@angular/core';

export interface Series {
  name: string;
  color: string;
  values: number[];
}

export interface Period {
  /** Sous le graphique. */
  label: string;
  /** Dans l'info-bulle et le tableau. */
  full: string;
}

/** Graduations entières et rondes, de 0 jusqu'au premier repère qui couvre `max`. */
export function ticks(max: number): number[] {
  const raw = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw)!;
  return Array.from({ length: Math.ceil(Math.max(1, max) / step) + 1 }, (_, i) => i * step);
}

/** Courbes d'évolution sur une même échelle, avec info-bulle par période et tableau équivalent. */
@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.css',
})
export class LineChart {
  readonly periods = input.required<Period[]>();
  readonly series = input.required<Series[]>();

  protected readonly ticks = computed(() =>
    ticks(Math.max(0, ...this.series().flatMap((series) => series.values))),
  );
  protected readonly top = computed(() => this.ticks().at(-1)!);

  /** Position d'une valeur dans le tracé, en pourcentage : milieu de sa période, hauteur. */
  protected x(index: number): number {
    return ((index + 0.5) / this.periods().length) * 100;
  }

  protected y(value: number): number {
    return (value / this.top()) * 100;
  }

  protected points(values: number[]): string {
    return values.map((value, index) => `${this.x(index)},${100 - this.y(value)}`).join(' ');
  }
}
