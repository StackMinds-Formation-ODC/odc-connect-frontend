import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { APPLICATION_STATUS_LABELS, AdminApplication } from '../../models/application.model';
import { OFFER_TYPE_LABELS, frenchDate } from '../../models/offer.model';

/** Détail d'une candidature, côté administration. */
@Component({
  selector: 'app-application-modal',
  templateUrl: './application-modal.html',
  // Même fenêtre que le détail d'un participant.
  styleUrl: '../participant-modal/participant-modal.css',
})
export class ApplicationModal {
  readonly application = input.required<AdminApplication>();
  readonly closed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly initials = computed(() =>
    this.application()
      .participantName.split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase(),
  );
  protected readonly date = computed(() => frenchDate(this.application().appliedAt.slice(0, 10)));

  constructor() {
    afterNextRender(() => {
      const box = this.box().nativeElement;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });
  }

  /** Touche Échap. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }
}
