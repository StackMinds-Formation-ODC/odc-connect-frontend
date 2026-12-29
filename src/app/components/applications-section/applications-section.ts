import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  APPLICATION_STATUS_LABELS,
  ApiApplication,
  interviewDate,
} from '../../models/application.model';
import { OFFER_TYPE_LABELS, frenchDate } from '../../models/offer.model';
import { ApplicationsService } from '../../services/applications.service';
import { DialogService } from '../../services/dialog.service';
import { Pagination } from '../pagination/pagination';
import { MyApplicationModal } from '../my-application-modal/my-application-modal';

@Component({
  selector: 'app-applications-section',
  imports: [RouterLink, Pagination, MyApplicationModal],
  templateUrl: './applications-section.html',
  styleUrls: ['./applications-section.css', './application-status.css'],
})
export class ApplicationsSection {
  private readonly service = inject(ApplicationsService);
  private readonly dialog = inject(DialogService);
  protected readonly list = this.service.mine;
  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly selected = signal<ApiApplication | null>(null);
  protected readonly applications = computed(() =>
    this.list.items().map((application) => ({
      ...application,
      date: frenchDate(application.appliedAt.slice(0, 10)),
      meeting: application.interview ? interviewDate(application.interview) : '',
    })),
  );

  constructor() {
    this.list.reset();
  }

  protected async cancel(application: ApiApplication): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Voulez-vous vraiment annuler votre candidature à « ${application.offerTitle} » ?`,
      { action: 'Annuler la candidature', tone: 'danger' },
    );
    if (!confirmed) return;
    this.service.cancel(application.id).subscribe({
      next: () => {
        this.list.reload();
        this.dialog.success('Votre candidature est annulée.');
      },
      error: (error) => {
        this.dialog.apiError(error);
        this.list.reload();
      },
    });
  }
}
