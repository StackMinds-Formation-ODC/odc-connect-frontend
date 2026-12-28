import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  APPLICATION_STATUS_LABELS,
  Candidate,
  interviewDate,
} from '../../models/application.model';
import { frenchDate } from '../../models/offer.model';
import { CandidatesService } from '../../services/candidates.service';
import { DialogService } from '../../services/dialog.service';
import { PagedList } from '../../utils/paged-list';
import { Pagination } from '../pagination/pagination';

/** Candidatures reçues, des plus récentes aux plus anciennes, regroupées par offre sur chaque page. */
@Component({
  selector: 'app-company-applications',
  imports: [RouterLink, Pagination],
  templateUrl: './company-applications.html',
  styleUrl: './company-applications.css',
})
export class CompanyApplications {
  private readonly api = inject(CandidatesService);
  private readonly dialog = inject(DialogService);

  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  protected readonly shortlistedOnly = this.api.shortlistedOnly;
  protected readonly list = new PagedList<Candidate>(
    (page) => this.api.list(page),
    (error) => this.dialog.apiError(error),
  );
  protected readonly groups = computed(() => {
    const groups = new Map<
      number,
      { title: string; candidates: (Candidate & { date: string; meeting: string })[] }
    >();
    for (const candidate of this.list.items()) {
      const group = groups.get(candidate.offerId) ?? {
        title: candidate.offerTitle,
        candidates: [],
      };
      group.candidates.push({
        ...candidate,
        date: frenchDate(candidate.appliedAt.slice(0, 10)),
        meeting: candidate.interview ? interviewDate(candidate.interview) : '',
      });
      groups.set(candidate.offerId, group);
    }
    return [...groups].map(([offerId, group]) => ({ offerId, ...group }));
  });

  constructor() {
    this.list.goTo(1);
  }

  protected filter(shortlistedOnly: boolean): void {
    this.shortlistedOnly.set(shortlistedOnly);
    this.list.reset();
  }
}
