import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DialogService } from '../../services/dialog.service';
import { VivierImport, VivierService } from '../../services/vivier.service';

/** Ajout de numéros au vivier depuis un classeur Excel. */
@Component({
  selector: 'app-vivier-import-modal',
  templateUrl: './vivier-import-modal.html',
  // Même fenêtre que le détail d'un participant.
  styleUrls: ['../participant-modal/participant-modal.css', './vivier-import-modal.css'],
})
export class VivierImportModal {
  readonly closed = output<void>();
  /** Le vivier a changé. */
  readonly imported = output<void>();

  private readonly dialog = inject(DialogService);
  private readonly vivier = inject(VivierService);
  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly file = signal<File | null>(null);
  protected readonly sending = signal(false);
  protected readonly result = signal<VivierImport | null>(null);

  constructor() {
    afterNextRender(() => {
      const box = this.box().nativeElement;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });
  }

  protected pick(input: HTMLInputElement): void {
    this.file.set(input.files?.[0] ?? null);
    this.result.set(null);
  }

  protected send(input: HTMLInputElement): void {
    const file = this.file();
    if (!file) return;
    this.sending.set(true);
    this.vivier.import(file).subscribe({
      next: (result) => {
        this.sending.set(false);
        this.result.set(result);
        this.file.set(null);
        // Sans cela, choisir à nouveau le même fichier corrigé ne déclencherait rien.
        input.value = '';
        this.imported.emit();
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        this.file.set(null);
        input.value = '';
        this.dialog.apiError(error);
      },
    });
  }

  protected downloadTemplate(): void {
    this.vivier.template().subscribe({
      next: (blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'modele-vivier.xlsx';
        link.click();
        URL.revokeObjectURL(link.href);
      },
      error: (error: HttpErrorResponse) => this.dialog.apiError(error),
    });
  }

  /** Touche Échap. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    this.closed.emit();
  }
}
