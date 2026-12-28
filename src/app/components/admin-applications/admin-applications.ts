import { Component, inject, signal } from '@angular/core';
import {
  APPLICATION_STATUS_LABELS,
  AdminApplication,
  ApplicationStatus,
} from '../../models/application.model';
import { frenchDate } from '../../models/offer.model';
import { ApplicationsService } from '../../services/applications.service';
import { DialogService } from '../../services/dialog.service';
import { PagedList } from '../../utils/paged-list';
import { ApplicationModal } from '../application-modal/application-modal';
import { Pagination } from '../pagination/pagination';

/** Toutes les candidatures, en consultation : les décisions reviennent aux entreprises. */
@Component({
  selector: 'app-admin-applications',
  imports: [ApplicationModal, Pagination],
  templateUrl: './admin-applications.html',
})
export class AdminApplications {
  private readonly dialog = inject(DialogService);
  private readonly service = inject(ApplicationsService);

  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  protected readonly statuses = Object.keys(APPLICATION_STATUS_LABELS) as ApplicationStatus[];
  /** Couleurs des pastilles de l'administration. */
  protected readonly statusClasses: Record<ApplicationStatus, string> = {
    SENT: 'pending',
    VIEWED: 'pending',
    SHORTLISTED: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  };

  private term = '';
  private status: ApplicationStatus | '' = '';
  protected readonly list = new PagedList<AdminApplication>(
    (page) => this.service.search(page, this.term, this.status),
    (error) => this.dialog.apiError(error),
  );
  /** Candidature affichée dans la fenêtre de détail. */
  protected readonly selected = signal<AdminApplication | null>(null);

  constructor() {
    this.list.goTo(1);
  }

  protected find(term: string): void {
    this.term = term;
    this.list.search();
  }

  protected filter(status: string): void {
    this.status = status as ApplicationStatus | '';
    this.list.goTo(1);
  }

  protected date(appliedAt: string): string {
    return frenchDate(appliedAt.slice(0, 10));
  }
}
