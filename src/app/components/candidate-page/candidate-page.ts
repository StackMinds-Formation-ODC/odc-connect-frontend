import { Component, DestroyRef, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { INTERESTS } from '../../data/interests';
import { PROFILE_LISTS } from '../../data/profile-lists';
import { ApiImage } from '../../directives/api-image';
import {
  APPLICATION_STATUS_LABELS,
  ApplicationStatus,
  Candidate,
  CandidateProfile,
  interviewDate,
} from '../../models/application.model';
import { frenchDate } from '../../models/offer.model';
import { CandidatesService } from '../../services/candidates.service';
import { DialogService } from '../../services/dialog.service';
import { initials } from '../../utils/initials';
import { CompanyTopbar } from '../company-topbar/company-topbar';

/** Page d'un candidat : profil, CV affiché sur place et décision de l'entreprise. */
@Component({
  selector: 'app-candidate-page',
  imports: [ReactiveFormsModule, RouterLink, ApiImage, CompanyTopbar],
  templateUrl: './candidate-page.html',
  styleUrls: ['../company-space/company-space.css', './candidate-page.css'],
  encapsulation: ViewEncapsulation.None,
})
export class CandidatePage {
  private readonly api = inject(CandidatesService);
  private readonly dialog = inject(DialogService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  private destroyed = false;

  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    at: ['', Validators.required],
    location: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    message: ['', Validators.maxLength(2000)],
  });
  /** Heure locale au format du champ `datetime-local` : premier choix possible. */
  protected readonly now = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
  protected readonly meeting = computed(() => {
    const interview = this.profile()?.application.interview;
    return interview ? { ...interview, date: interviewDate(interview) } : null;
  });

  protected readonly statusLabels = APPLICATION_STATUS_LABELS;
  /** Les navigateurs mobiles, notamment, n'affichent pas un PDF dans un cadre. */
  protected readonly canShowPdf = navigator.pdfViewerEnabled !== false;
  protected readonly profile = signal<CandidateProfile | null>(null);
  protected readonly missing = signal(false);
  protected readonly cv = signal<{ url: string; frame: SafeResourceUrl } | null>(null);
  protected readonly cvFailed = signal(false);

  protected readonly initials = computed(() => {
    const profile = this.profile();
    return profile ? initials(profile.application) : '';
  });
  protected readonly photo = computed(() =>
    this.profile()?.hasPhoto ? this.api.photoAddress(this.id) : null,
  );
  protected readonly appliedOn = computed(() =>
    frenchDate(this.profile()?.application.appliedAt.slice(0, 10) ?? ''),
  );
  protected readonly cvName = computed(() => {
    const application = this.profile()?.application;
    return `CV ${application?.firstName} ${application?.lastName}.pdf`;
  });
  protected readonly interests = computed(() =>
    INTERESTS.filter((interest) => this.profile()?.centerOfInterest.includes(interest.value))
      .map((interest) => interest.label)
      .join(', '),
  );
  /** Les listes du profil, présentées comme dans l'espace du participant ; les vides sont omises. */
  protected readonly sections = computed(() => {
    const background = this.profile()?.background;
    if (!background) return [];
    return PROFILE_LISTS.map((list) => ({
      title: list.title,
      items: background[list.resource as keyof typeof background].map((item) =>
        list.view(item as Parameters<typeof list.view>[0]),
      ),
    })).filter((section) => section.items.length);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      const file = this.cv();
      if (file) URL.revokeObjectURL(file.url);
    });
    this.api.open(this.id).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        if (profile.hasCv) this.loadCv();
      },
      error: (error) => {
        this.missing.set(true);
        this.dialog.apiError(error);
      },
    });
  }

  /** Accepter ou refuser se confirme : le participant voit aussitôt la réponse. */
  protected async decide(status: ApplicationStatus): Promise<void> {
    const profile = this.profile();
    if (!profile) return;
    const { firstName, lastName, interview } = profile.application;
    if (status !== 'SHORTLISTED') {
      const refusal = status === 'REJECTED';
      const confirmed = await this.dialog.confirm(
        `${refusal ? 'Refuser' : 'Accepter'} la candidature de ${firstName} ${lastName} ?` +
          (refusal && interview ? " L'entretien prévu sera annulé." : ''),
        { action: refusal ? 'Refuser' : 'Accepter', tone: refusal ? 'danger' : 'success' },
      );
      if (!confirmed) return;
    }
    this.api.setStatus(this.id, status).subscribe({
      next: (application) => {
        this.update(application);
        if (status === 'REJECTED') this.editing.set(false);
      },
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected editInterview(): void {
    const interview = this.profile()?.application.interview;
    this.form.reset({
      at: interview?.at.slice(0, 16) ?? '',
      location: interview?.location ?? '',
      message: interview?.message ?? '',
    });
    this.editing.set(true);
  }

  protected sendInterview(): void {
    if (this.form.invalid) {
      this.dialog.danger("Indiquez la date et le lieu de l'entretien.");
      return;
    }
    const { at, location, message } = this.form.getRawValue();
    this.saving.set(true);
    this.api.scheduleInterview(this.id, { at, location, message }).subscribe({
      next: (application) => {
        this.update(application);
        this.editing.set(false);
        this.saving.set(false);
      },
      error: (error) => {
        this.saving.set(false);
        this.dialog.apiError(error);
      },
    });
  }

  protected async cancelInterview(): Promise<void> {
    const confirmed = await this.dialog.confirm(
      "Annuler l'entretien ? La convocation disparaîtra de l'espace du candidat.",
      { action: "Annuler l'entretien", tone: 'danger' },
    );
    if (!confirmed) return;
    this.api.cancelInterview(this.id).subscribe({
      next: (application) => this.update(application),
      error: (error) => this.dialog.apiError(error),
    });
  }

  private update(application: Candidate): void {
    const profile = this.profile();
    if (profile) this.profile.set({ ...profile, application });
  }

  /** Le CV est protégé par le jeton : on le télécharge puis on l'affiche depuis la mémoire. */
  private loadCv(): void {
    this.api.cv(this.id).subscribe({
      next: (blob) => {
        if (this.destroyed) return;
        // Type imposé : le cadre ne doit jamais interpréter le fichier comme une page.
        const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        // Adresse créée ici même, donc sûre pour le cadre.
        const frame = this.sanitizer.bypassSecurityTrustResourceUrl(`${url}#view=FitH&navpanes=0`);
        this.cv.set({ url, frame });
      },
      error: () => this.cvFailed.set(true),
    });
  }
}
