import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { Dialog, DialogService, DialogTone } from '../../services/dialog.service';

const ICONS: Record<DialogTone, string> = {
  success: 'fa-circle-check',
  warning: 'fa-triangle-exclamation',
  danger: 'fa-circle-xmark',
};

/** Affiche la modale en cours, posée une seule fois à la racine de l'application. */
@Component({
  selector: 'app-dialog-host',
  templateUrl: './dialog-host.html',
  styleUrl: './dialog-host.css',
})
export class DialogHost {
  protected readonly dialogs = inject(DialogService);
  private readonly box = viewChild<ElementRef<HTMLDialogElement>>('box');

  protected readonly icons = ICONS;
  protected readonly text = signal('');

  constructor() {
    effect(() => {
      const box = this.box()?.nativeElement;
      if (!box || box.open) return;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });

    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationStart) this.dialogs.cancelQuestions();
      });
  }

  protected answer(dialog: Dialog, value: string | null): void {
    // `close` rend le focus à l'élément qui l'avait avant l'ouverture.
    this.box()?.nativeElement.close?.();
    this.text.set('');
    this.dialogs.settle(dialog, value);
  }

  protected submit(event: Event, dialog: Dialog): void {
    event.preventDefault();
    const value = this.text().trim();
    if (dialog.inputLabel && !value) return;
    this.answer(dialog, value);
  }

  /** Touche Échap. */
  protected dismiss(event: Event, dialog: Dialog): void {
    event.preventDefault();
    this.answer(dialog, null);
  }
}
