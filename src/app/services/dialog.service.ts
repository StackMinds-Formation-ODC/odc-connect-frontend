import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';

export type DialogTone = 'success' | 'warning' | 'danger';

export interface Dialog {
  tone: DialogTone;
  title: string;
  message: string;
  /** Libellé du bouton principal. */
  action: string;
  /** Présent quand une réponse est attendue (confirmation ou saisie). */
  cancel?: string;
  /** Présent quand une saisie obligatoire est demandée. */
  inputLabel?: string;
  /** `null` si la modale est annulée, sinon le texte saisi (vide sans saisie). */
  answer(value: string | null): void;
}

interface QuestionOptions {
  title?: string;
  action?: string;
  tone?: DialogTone;
}

/** Toutes les modales de l'application, affichées une à une par `DialogHost`. */
@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly queue = signal<Dialog[]>([]);
  readonly current = computed(() => this.queue()[0] ?? null);

  success(message: string, title = 'Succès'): void {
    this.notify('success', title, message);
  }

  warning(message: string, title = 'Attention'): void {
    this.notify('warning', title, message);
  }

  danger(message: string, title = 'Erreur'): void {
    this.notify('danger', title, message);
  }

  /** Affiche le refus de l'API ; un 401 est déjà traité par l'intercepteur (retour à la connexion). */
  apiError(error: HttpErrorResponse): void {
    if (error.status === 401) return;
    const details = Object.values(error.error?.validationErrors ?? {}).join('\n');
    this.danger(
      details ||
        (error.status && error.error?.message) ||
        'Serveur injoignable. Réessayez plus tard.',
    );
  }

  async confirm(message: string, options: QuestionOptions = {}): Promise<boolean> {
    return (await this.ask(message, options)) !== null;
  }

  /** Saisie obligatoire ; `null` si la modale est annulée. */
  prompt(
    message: string,
    inputLabel: string,
    options: QuestionOptions = {},
  ): Promise<string | null> {
    return this.ask(message, options, inputLabel);
  }

  settle(dialog: Dialog, value: string | null): void {
    if (!this.queue().includes(dialog)) return;
    this.queue.update((list) => list.filter((other) => other !== dialog));
    dialog.answer(value);
  }

  /** Les questions posées par une page n'ont plus de sens quand on la quitte. */
  cancelQuestions(): void {
    for (const dialog of this.queue()) {
      if (dialog.cancel) this.settle(dialog, null);
    }
  }

  private notify(tone: DialogTone, title: string, message: string): void {
    // Plusieurs appels en échec en même temps ne doivent pas empiler le même message.
    if (this.queue().some((d) => !d.cancel && d.tone === tone && d.message === message)) return;
    this.push({ tone, title, message, action: 'OK', answer: () => {} });
  }

  private ask(
    message: string,
    { title = 'Confirmation', action = 'Confirmer', tone = 'warning' }: QuestionOptions,
    inputLabel?: string,
  ): Promise<string | null> {
    return new Promise((answer) =>
      this.push({ tone, title, message, action, cancel: 'Annuler', inputLabel, answer }),
    );
  }

  private push(dialog: Dialog): void {
    this.queue.update((list) => [...list, dialog]);
  }
}
