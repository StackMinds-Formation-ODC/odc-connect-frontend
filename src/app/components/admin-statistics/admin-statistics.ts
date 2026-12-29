import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { APPLICATION_STATUS_LABELS, ApplicationStatus } from '../../models/application.model';
import {
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  OfferStatus,
  OfferType,
} from '../../models/offer.model';
import { DialogService } from '../../services/dialog.service';
import { Count, Statistics, StatisticsService } from '../../services/statistics.service';
import { percent } from '../../utils/percent';
import { reportRows, toCsv } from '../../utils/statistics-report';
import { BarList } from '../bar-list/bar-list';
import { LineChart } from '../line-chart/line-chart';
import { PieChart } from '../pie-chart/pie-chart';
import { RadarChart } from '../radar-chart/radar-chart';

/** Couleurs vérifiées pour rester distinctes, y compris pour les daltoniens. */
const COLOR = {
  orange: '#e56a00',
  blue: '#257de0',
  yellow: '#f2a600',
  violet: '#6a4ce2',
  green: '#008a17',
  red: '#ec4647',
  aqua: '#00b894',
  rest: '#e8e2dc',
};

const APPLICATION_COLORS: Record<ApplicationStatus, string> = {
  SENT: COLOR.blue,
  VIEWED: COLOR.yellow,
  SHORTLISTED: COLOR.violet,
  APPROVED: COLOR.green,
  REJECTED: COLOR.red,
};

const OFFER_STATUS_COLORS: Record<OfferStatus, string> = {
  PENDING_MODERATION: COLOR.yellow,
  PUBLISHED: COLOR.blue,
  REJECTED: COLOR.red,
  EXPIRED: COLOR.violet,
};

const OFFER_TYPE_COLORS: Record<OfferType, string> = {
  CDD: COLOR.blue,
  CDI: COLOR.orange,
  STAGE: COLOR.aqua,
  FREELANCE: COLOR.violet,
};

/** Tranches de complétion : une seule teinte, de plus en plus foncée. */
const COMPLETION_COLORS = ['#f2913d', '#d26400', '#9c4700', '#632d00'];

/** Au-delà, les noms autour du radar se chevauchent. */
const RADAR_AXES = 7;

const periods = (counts: Count[]) =>
  counts.map(({ key }) => {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(year, month - 1);
    return {
      label: date.toLocaleDateString('fr-FR', { month: 'short' }),
      full: date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    };
  });

const sum = (counts: Count[]) => counts.reduce((total, count) => total + count.value, 0);

/** Part des profils et part des offres qui citent chaque compétence, les plus citées d'abord. */
function skillShares(data: Statistics, offers: number) {
  const share = (counts: Count[], name: string, total: number) => {
    const count = counts.find(({ key }) => key === name)?.value ?? 0;
    return total ? Math.round((count / total) * 100) : 0;
  };
  const names = new Set([...data.participantSkills, ...data.offerSkills].map(({ key }) => key));
  const rows = [...names]
    .map((name) => ({
      name,
      people: share(data.participantSkills, name, data.participants.total),
      asked: share(data.offerSkills, name, offers),
    }))
    .sort((a, b) => b.people + b.asked - a.people - a.asked || a.name.localeCompare(b.name))
    .slice(0, RADAR_AXES);
  return {
    axes: rows.map((row) => row.name),
    series: [
      {
        name: 'Profils qui la déclarent',
        color: COLOR.blue,
        values: rows.map((row) => row.people),
      },
      {
        name: 'Offres qui la demandent',
        color: COLOR.orange,
        values: rows.map((row) => row.asked),
      },
    ],
  };
}

/** Tout ce que les graphiques affichent, à partir de la réponse de l'API. */
function toView(data: Statistics) {
  const { participants: people } = data;
  const offers = sum(data.offersByStatus);
  const profiles = sum(data.completion);
  const step = (label: string, value: number, previous?: number) => ({
    label,
    value,
    passed: previous === undefined ? '' : `${percent(value, previous)} de l’étape précédente`,
  });

  return {
    ...data,
    rate: percent(people.registered, people.vivier),
    applications: sum(data.applicationsByStatus),
    published: data.offersByStatus.find((count) => count.key === 'PUBLISHED')?.value ?? 0,
    offers,
    vivierSlices: [
      { label: 'Inscrits', value: people.registered, color: COLOR.orange },
      { label: 'Pas encore inscrits', value: people.vivier - people.registered, color: COLOR.rest },
    ],
    steps: [
      step('Numéros du vivier', people.vivier),
      step('Inscrits', people.registered, people.vivier),
      step('Profil à 50 % ou plus', people.eligible, people.registered),
      step('Ont postulé', people.applied, people.eligible),
      step('Ont été acceptés', people.accepted, people.applied),
    ],
    periods: periods(data.applicationsByMonth),
    activity: [
      {
        name: 'Candidatures',
        color: COLOR.orange,
        values: data.applicationsByMonth.map((count) => count.value),
      },
      {
        name: 'Inscriptions',
        color: COLOR.blue,
        values: data.registrationsByMonth.map((count) => count.value),
      },
    ],
    statusSlices: data.applicationsByStatus.map(({ key, value }) => ({
      label: APPLICATION_STATUS_LABELS[key as ApplicationStatus],
      value,
      color: APPLICATION_COLORS[key as ApplicationStatus],
    })),
    topBars: data.topOffers.map((offer) => ({
      label: `${offer.title} · ${offer.companyName}`,
      value: offer.applications,
    })),
    offerStatusSlices: data.offersByStatus.map(({ key, value }) => ({
      label: OFFER_STATUS_LABELS[key as OfferStatus],
      value,
      color: OFFER_STATUS_COLORS[key as OfferStatus],
    })),
    offerTypeSlices: data.offersByType.map(({ key, value }) => ({
      label: OFFER_TYPE_LABELS[key as OfferType],
      value,
      color: OFFER_TYPE_COLORS[key as OfferType],
    })),
    completionSlices: data.completion.map(({ key, value }, index) => ({
      label: `${key.replace('-', ' à ')} %`,
      value,
      color: COMPLETION_COLORS[index],
    })),
    // Les deux dernières tranches : 50 % et plus, le seuil pour postuler.
    canApply: percent(sum(data.completion.slice(2)), profiles),
    skills: skillShares(data, offers),
  };
}

/** Suivi du vivier, des inscriptions, des offres et des candidatures, avec export du bilan. */
@Component({
  selector: 'app-admin-statistics',
  imports: [BarList, LineChart, PieChart, RadarChart],
  templateUrl: './admin-statistics.html',
  styleUrl: './admin-statistics.css',
  host: {
    '(window:beforeprint)': 'showTables(true)',
    '(window:afterprint)': 'showTables(false)',
  },
})
export class AdminStatistics {
  private readonly dialog = inject(DialogService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly data = signal<Statistics | null>(null);
  protected readonly view = computed(() => {
    const data = this.data();
    return data && toView(data);
  });
  protected readonly today = new Date().toLocaleDateString('fr-FR', { dateStyle: 'long' });
  private printing = false;
  private title = '';
  private opened: HTMLDetailsElement[] = [];

  constructor() {
    inject(StatisticsService)
      .load()
      .subscribe({
        next: (data) => this.data.set(data),
        error: (error: HttpErrorResponse) => this.dialog.apiError(error),
      });
  }

  /** La fenêtre d'impression du navigateur propose « Enregistrer au format PDF ». */
  protected exportPdf(): void {
    window.print();
  }

  protected exportCsv(): void {
    const data = this.data();
    if (!data) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([toCsv(reportRows(data, this.today))], { type: 'text/csv;charset=utf-8' }),
    );
    link.download = `${this.fileName()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  /** Sur le papier, les tableaux sont dépliés ; le titre de la page nomme le fichier PDF. */
  protected showTables(printing: boolean): void {
    // Le navigateur peut annoncer deux fois l'impression : on ne mémorise l'état qu'une fois.
    if (printing === this.printing) return;
    this.printing = printing;
    if (printing) {
      this.title = document.title;
      document.title = this.fileName();
      this.opened = [...this.host.nativeElement.querySelectorAll('details')].filter(
        (details) => !details.open,
      );
    } else {
      document.title = this.title;
    }
    this.opened.forEach((details) => (details.open = printing));
  }

  private fileName(): string {
    const now = new Date();
    const two = (value: number) => String(value).padStart(2, '0');
    return `bilan-odc-connect-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  }
}
