import { Component, computed, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiImage } from '../../directives/api-image';
import { ApiSessionService } from '../../services/api-session.service';
import { CompaniesService } from '../../services/companies.service';
import { passwordProblem } from '../../utils/password-change';
import { isPhone, normalizePhone } from '../../utils/phone';
import { DialogService } from '../../services/dialog.service';
import { AccountClosure } from '../account-closure/account-closure';
import { CONSENT_REQUIRED, PrivacyNotice } from '../privacy-notice/privacy-notice';

@Component({
  selector: 'app-company-profile',
  imports: [AccountClosure, PrivacyNotice, ReactiveFormsModule, ApiImage],
  templateUrl: './company-profile.html',
})
export class CompanyProfile {
  private readonly dialog = inject(DialogService);
  private readonly companies = inject(CompaniesService);
  private readonly session = inject(ApiSessionService);
  protected readonly company = this.companies.own;
  protected readonly logo = this.companies.ownLogo;
  protected readonly saving = signal(false);
  protected readonly consent = signal(false);
  /** Secteur ou site web encore vide : l'entreprise complète son profil. */
  protected readonly incomplete = computed(() => {
    const company = this.company();
    return !!company && (!company.sector || !company.website);
  });
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: '',
    phone: '',
    sector: '',
    website: '',
  });
  protected readonly passwordForm = inject(NonNullableFormBuilder).group({
    current: '',
    password: '',
    confirmation: '',
  });

  constructor() {
    effect(() => {
      const company = this.company();
      if (!company) return;
      this.form.setValue({
        email: company.email,
        phone: company.phone,
        sector: company.sector ?? '',
        website: company.website ?? '',
      });
    });
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    if (!value.email.trim() || !isPhone(value.phone)) {
      this.dialog.warning("L'e-mail et un numéro de téléphone valide sont obligatoires.");
      return;
    }
    if (this.incomplete() && !this.consent()) {
      this.dialog.warning(CONSENT_REQUIRED);
      return;
    }
    this.send(
      this.companies.updateOwn({
        email: value.email.trim(),
        phone: normalizePhone(value.phone),
        sector: value.sector.trim(),
        website: value.website.trim(),
      }),
      'Votre profil a été enregistré.',
    );
  }

  protected uploadLogo(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (file) this.send(this.companies.uploadLogo(file), 'Votre logo a été enregistré.');
  }

  protected async removeLogo(): Promise<void> {
    if (!(await this.dialog.confirm('Retirer le logo ?', { action: 'Retirer', tone: 'danger' })))
      return;
    this.send(this.companies.removeLogo(), 'Le logo a été retiré.');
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
      error: (error) => this.dialog.apiError(error),
    });
  }

  private send(request: Observable<unknown>, message: string): void {
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialog.success(message);
      },
      error: (error) => {
        this.saving.set(false);
        this.dialog.apiError(error);
      },
    });
  }
}
