import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Company } from '../../services/companies.service';

/** Détail d'une entreprise, côté administration. */
@Component({
  selector: 'app-company-modal',
  templateUrl: './company-modal.html',
  // Même fenêtre que le détail d'un participant.
  styleUrl: '../participant-modal/participant-modal.css',
})
export class CompanyModal {
  readonly company = input.required<Company>();
  readonly closed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly initials = computed(() =>
    this.company().companyName.slice(0, 2).toUpperCase(),
  );
  protected readonly date = computed(() =>
    new Date(this.company().createdAt).toLocaleDateString('fr-FR'),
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
