import {
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ApiImage } from '../../directives/api-image';
import {
  APPLICATION_STATUS_LABELS,
  ApiApplication,
  ApplicationDetail,
  interviewDate,
} from '../../models/application.model';
import {
  DEFAULT_POSTER,
  OFFER_TYPE_LABELS,
  PRESENCE_LABELS,
  displayedStatus,
  frenchDate,
} from '../../models/offer.model';
import { ApplicationsService } from '../../services/applications.service';

/** Détail d'une candidature, côté participant : ce qu'il a envoyé et l'offre visée. */
@Component({
  selector: 'app-my-application-modal',
  imports: [ApiImage],
  templateUrl: './my-application-modal.html',
  // Même fenêtre que les détails de l'administration.
  styleUrls: [
    '../participant-modal/participant-modal.css',
    '../applications-section/application-status.css',
    './my-application-modal.css',
  ],
})
export class MyApplicationModal implements OnInit {
  /** Ligne de la liste : son titre s'affiche sans attendre le détail. */
  readonly application = input.required<ApiApplication>();
  readonly closed = output<void>();

  private readonly service = inject(ApplicationsService);
  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly presenceLabels = PRESENCE_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;

  protected readonly detail = signal<ApplicationDetail | null>(null);
  protected readonly failed = signal(false);
  protected readonly status = computed(
    () => this.detail()?.application.status ?? this.application().status,
  );
  protected readonly meeting = computed(() => {
    const interview = (this.detail()?.application ?? this.application()).interview;
    return interview ? { ...interview, date: interviewDate(interview) } : null;
  });
  protected readonly date = computed(() => frenchDate(this.application().appliedAt.slice(0, 10)));
  protected readonly offer = computed(() => {
    const offer = this.detail()?.offer;
    if (!offer) return null;
    return {
      ...offer,
      poster: this.service.posterOf(this.application().id, offer),
      deadline: frenchDate(offer.deadline),
      expired: displayedStatus(offer) === 'EXPIRED',
    };
  });

  constructor() {
    afterNextRender(() => {
      const box = this.box().nativeElement;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });
  }

  ngOnInit(): void {
    this.service.detail(this.application().id).subscribe({
      next: (detail) => this.detail.set(detail),
      error: () => this.failed.set(true),
    });
  }

  /** Touche Échap. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }
}
