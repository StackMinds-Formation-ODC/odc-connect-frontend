import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CompaniesService, Company } from '../../services/companies.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-admin-companies',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-companies.html',
  styleUrl: './admin-companies.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminCompanies {
  private readonly dialog = inject(DialogService);
  private readonly service = inject(CompaniesService);

  protected readonly companies = signal<Company[]>([]);
  protected readonly saving = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    companyName: '',
    phone: '',
    email: '',
    sector: '',
  });

  constructor() {
    this.service.list().subscribe({
      next: (companies) => this.companies.set(companies),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    if (!value.companyName.trim() || !value.phone.trim()) {
      this.dialog.warning("Le nom de l'entreprise et le téléphone sont obligatoires.");
      return;
    }
    this.saving.set(true);
    this.service.create({ ...value, phone: value.phone.replace(/[\s.-]/g, '') }).subscribe({
      next: (company) => {
        this.companies.update((list) => [...list, company]);
        this.dialog.success(
          `Compte créé pour ${company.companyName}.\nE-mail : ${company.email}\nMot de passe : password123\nConnexion sur la page « Espace entreprise » (/entreprise/connexion).`,
        );
        this.form.reset();
        this.saving.set(false);
      },
      error: (error) => {
        this.saving.set(false);
        this.dialog.apiError(error);
      },
    });
  }
}
