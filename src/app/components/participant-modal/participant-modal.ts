import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { INTERESTS } from '../../data/interests';
import { Participant } from '../../models/participant.model';
import { initials } from '../../utils/initials';

/** Détail d'un participant, côté administration. */
@Component({
  selector: 'app-participant-modal',
  templateUrl: './participant-modal.html',
  styleUrl: './participant-modal.css',
})
export class ParticipantModal {
  readonly participant = input.required<Participant>();
  readonly closed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly initials = computed(() => initials(this.participant()));
  protected readonly interests = computed(() =>
    INTERESTS.filter((interest) => this.participant().centerOfInterest.includes(interest.value))
      .map((interest) => interest.label)
      .join(', '),
  );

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
