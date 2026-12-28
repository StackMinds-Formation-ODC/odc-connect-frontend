import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  APPLICATION_STATUS_LABELS,
  ApiApplication,
  interviewDate,
} from '../../models/application.model';
import { OFFER_TYPE_LABELS, frenchDate } from '../../models/offer.model';
import { ApplicationsService } from '../../services/applications.service';
import { Pagination } from '../pagination/pagination';
import { MyApplicationModal } from '../my-application-modal/my-application-modal';

@Component({
  selector: 'app-applications-section',
  imports: [RouterLink, Pagination, MyApplicationModal],
  templateUrl: './applications-section.html',
  styleUrls: ['./applications-section.css', './application-status.css'],
})
export class ApplicationsSection {
  protected readonly list = inject(ApplicationsService).mine;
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
}
