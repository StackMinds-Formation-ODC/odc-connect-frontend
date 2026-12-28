import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CompaniesService, Company } from '../../services/companies.service';
import { DialogService } from '../../services/dialog.service';
import { PAGE_SIZE, PagedList } from '../../utils/paged-list';
import { Pagination } from '../pagination/pagination';
import { CompanyModal } from '../company-modal/company-modal';

@Component({
  selector: 'app-admin-companies',
  imports: [ReactiveFormsModule, CompanyModal, Pagination],
  templateUrl: './admin-companies.html',
  styleUrl: './admin-companies.css',
  encapsulation: ViewEncapsulation.None,
})
export class AdminCompanies {
  private readonly dialog = inject(DialogService);
  private readonly service = inject(CompaniesService);

  protected readonly list = new PagedList<Company>(
    (page) => this.service.list(page),
    (error) => this.dialog.apiError(error),
  );
  protected readonly saving = signal(false);
  /** Entreprise affichée dans la fenêtre de détail. */
  protected readonly selected = signal<Company | null>(null);
  protected readonly form = inject(NonNullableFormBuilder).group({
    companyName: '',
    phone: '',
    email: '',
    sector: '',
  });

  constructor() {
    this.list.goTo(1);
  }

  protected async revoke(company: Company): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Révoquer l'accès de ${company.companyName} ? Cette entreprise ne pourra plus se connecter et ses offres ne seront plus visibles des participants.`,
      { action: 'Révoquer', tone: 'danger' },
    );
    if (confirmed) this.setAccess(company, false);
  }

  protected async restore(company: Company): Promise<void> {
    const confirmed = await this.dialog.confirm(`Rétablir l'accès de ${company.companyName} ?`, {
      action: 'Rétablir',
      tone: 'success',
    });
    if (confirmed) this.setAccess(company, true);
  }

  private setAccess(company: Company, allowed: boolean): void {
    this.service.setAccess(company.id, allowed).subscribe({
      next: () => {
        const status: Company['status'] = allowed ? 'APPROVED' : 'SUSPENDED';
        this.list.patch((c) => (c.id === company.id ? { ...c, status } : c));
        this.dialog.success(allowed ? "L'accès a été rétabli." : "L'accès a été révoqué.");
      },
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
        // Les entreprises sont dans l'ordre de création : la nouvelle est sur la dernière page.
        this.list.goTo(Math.ceil((this.list.total() + 1) / PAGE_SIZE));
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
