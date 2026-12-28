import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AdminAccountService } from '../../services/admin-account.service';
import { ApiSessionService } from '../../services/api-session.service';
import { DialogService } from '../../services/dialog.service';
import { passwordProblem } from '../../utils/password-change';
import { isPhone, normalizePhone } from '../../utils/phone';

/** « Mon compte » : l'administrateur modifie ses informations et son mot de passe. */
@Component({
  selector: 'app-admin-account-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-account-modal.html',
  // Même fenêtre que le détail d'un participant.
  styleUrls: ['../participant-modal/participant-modal.css', './admin-account-modal.css'],
})
export class AdminAccountModal {
  readonly closed = output<void>();

  private readonly dialog = inject(DialogService);
  protected readonly accounts = inject(AdminAccountService);
  private readonly session = inject(ApiSessionService);
  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected readonly saving = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  protected readonly passwordForm = inject(NonNullableFormBuilder).group({
    current: '',
    password: '',
    confirmation: '',
  });

  constructor() {
    effect(() => {
      const account = this.accounts.account();
      if (!account) return;
      this.form.setValue({
        firstName: account.firstName ?? '',
        lastName: account.lastName ?? '',
        email: account.email,
        phone: account.phone,
      });
    });
    afterNextRender(() => {
      const box = this.box().nativeElement;
      // `showModal` piège le focus et bloque la page ; absent de l'environnement de test.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    });
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    const input = {
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim(),
      phone: normalizePhone(value.phone),
    };
    if (!input.firstName || !input.lastName || !input.email || !isPhone(input.phone)) {
      this.dialog.warning('Le prénom, le nom, l’e-mail et un téléphone valide sont obligatoires.');
      return;
    }
    this.saving.set(true);
    this.accounts.save(input).subscribe({
      next: () => {
        this.saving.set(false);
        this.dialog.success('Vos informations ont été enregistrées.');
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.dialog.apiError(error);
      },
    });
  }

  protected changePassword(): void {
    const { current, password, confirmation } = this.passwordForm.getRawValue();
    const problem = passwordProblem(current, password, confirmation);
    if (problem) {
      this.dialog.warning(problem);
      return;
    }
    this.session.changePassword(current, password).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.dialog.success('Votre mot de passe a été changé.');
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
