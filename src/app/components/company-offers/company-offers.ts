import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { ApiImage } from '../../directives/api-image';
import {
  ApiOffer,
  DEFAULT_POSTER,
  OFFER_STATUS_LABELS,
  OFFER_TYPE_LABELS,
  OfferType,
  PRESENCE_LABELS,
  PresenceType,
  displayedStatus,
  frenchDate,
  isoToday,
  posterAddress,
} from '../../models/offer.model';
import { CompaniesService } from '../../services/companies.service';
import {
  COMPANY_OFFERS,
  OfferStats,
  OffersApiService,
  Skill,
} from '../../services/offers-api.service';
import { DialogService } from '../../services/dialog.service';
import { PagedList } from '../../utils/paged-list';
import { Pagination } from '../pagination/pagination';

const MAX_SKILLS = 10;

@Component({
  selector: 'app-company-offers',
  imports: [ReactiveFormsModule, ApiImage, Pagination],
  templateUrl: './company-offers.html',
})
export class CompanyOffers {
  private readonly dialog = inject(DialogService);
  private readonly api = inject(OffersApiService);
  private readonly company = inject(CompaniesService).own;
  private readonly injector = inject(Injector);
  private readonly formPanel = viewChild<ElementRef<HTMLElement>>('formPanel');
  private poster: File | null = null;

  protected readonly typeLabels = OFFER_TYPE_LABELS;
  protected readonly presenceLabels = PRESENCE_LABELS;
  protected readonly statusLabels = OFFER_STATUS_LABELS;
  protected readonly defaultPoster = DEFAULT_POSTER;
  protected readonly statusOf = displayedStatus;
  protected readonly date = frenchDate;
  protected readonly today = isoToday();

  protected readonly list = new PagedList<ApiOffer>(
    (page) => this.api.mine(page),
    (error) => this.dialog.apiError(error),
  );
  private readonly counts = signal<OfferStats>({ total: 0, published: 0, pending: 0, rejected: 0 });
  protected readonly stats = computed(() => {
    const { total, published, pending, rejected } = this.counts();
    return [
      { label: 'Offres déposées', value: total, icon: 'fa-briefcase', tone: 'all' },
      { label: 'Publiées', value: published, icon: 'fa-circle-check', tone: 'success' },
      { label: 'En attente', value: pending, icon: 'fa-hourglass-half', tone: 'warning' },
      { label: 'Refusées', value: rejected, icon: 'fa-circle-xmark', tone: 'danger' },
    ];
  });
  /** Offre en cours de saisie : `new` pour une nouvelle, `null` si le formulaire est fermé. */
  protected readonly editing = signal<ApiOffer | 'new' | null>(null);
  protected readonly saving = signal(false);
  protected readonly types = computed(() =>
    (Object.keys(OFFER_TYPE_LABELS) as OfferType[]).filter(
      (type) => type !== 'FREELANCE' || this.company()?.freelanceAllowed,
    ),
  );
  protected readonly presences = Object.keys(PRESENCE_LABELS) as PresenceType[];
  protected readonly maxSkills = MAX_SKILLS;

  private readonly catalogue = signal<Skill[]>([]);
  /** Cases à cocher par catégorie, sans la saisie libre des participants. */
  protected readonly skillGroups = computed(() => {
    const groups = new Map<string, string[]>();
    const listed = this.catalogue()
      .filter((skill) => skill.category)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    for (const { name, category } of listed) {
      groups.set(category!, [...(groups.get(category!) ?? []), name]);
    }
    const result = [...groups]
      .map(([category, skills]) => ({ category, skills }))
      .sort((a, b) => a.category.localeCompare(b.category, 'fr'));
    // Une offre peut déjà porter une compétence hors référentiel : elle doit rester décochable.
    const current = this.editing();
    const others =
      current && current !== 'new'
        ? current.skills.filter((name) => !listed.some((skill) => skill.name === name))
        : [];
    return others.length ? [...result, { category: 'Autres', skills: others }] : result;
  });

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: '',
    type: 'CDI' as OfferType,
    presenceType: 'IN_PERSON' as PresenceType,
    city: '',
    deadline: '',
    skills: [[] as string[]],
    description: '',
  });

  constructor() {
    this.list.goTo(1);
    this.loadStats();
    this.api.skills().subscribe({
      next: (skills) => this.catalogue.set(skills),
      error: (error) => this.dialog.apiError(error),
    });
  }

  protected posterOf(offer: ApiOffer): string | null {
    return posterAddress(COMPANY_OFFERS, offer);
  }

  protected open(offer: ApiOffer | 'new'): void {
    this.poster = null;
    this.form.reset(offer === 'new' ? {} : { ...offer, skills: [...offer.skills] });
    this.editing.set(offer);
    afterNextRender(
      () => this.formPanel()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      { injector: this.injector },
    );
  }

  protected isChosen(skill: string): boolean {
    return this.form.controls.skills.value.includes(skill);
  }

  /** Une case non cochée est bloquée une fois le maximum atteint. */
  protected isLocked(skill: string): boolean {
    return !this.isChosen(skill) && this.form.controls.skills.value.length >= MAX_SKILLS;
  }

  protected toggleSkill(skill: string): void {
    const control = this.form.controls.skills;
    if (this.isChosen(skill)) {
      control.setValue(control.value.filter((chosen) => chosen !== skill));
    } else if (!this.isLocked(skill)) {
      control.setValue([...control.value, skill]);
    }
  }

  protected selectPoster(input: HTMLInputElement): void {
    this.poster = input.files?.[0] ?? null;
  }

  protected submit(): void {
    const current = this.editing();
    if (!current) return;
    const value = this.form.getRawValue();
    const missing = [
      ['le titre', value.title],
      ['la ville', value.city],
      ['la date limite', value.deadline],
      ['la description', value.description],
    ]
      .filter(([, entry]) => !entry.trim())
      .map(([label]) => label);
    if (missing.length) {
      this.dialog.warning(`Veuillez renseigner ${missing.join(', ')}.`);
      return;
    }
    if (value.deadline < this.today) {
      this.dialog.warning('La date limite est dépassée.');
      return;
    }
    if (!value.skills.length) {
      this.dialog.warning('Cochez au moins une compétence.');
      return;
    }

    const poster = this.poster;
    this.saving.set(true);
    this.api
      .save(value, current === 'new' ? undefined : current.id)
      .pipe(
        switchMap((saved) =>
          poster
            ? this.api.uploadPoster(saved.id, poster).pipe(
                // L'offre est déjà enregistrée : seule l'affiche est à reprendre.
                catchError((error) => {
                  this.dialog.apiError(error);
                  return of(saved);
                }),
              )
            : of(saved),
        ),
      )
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.editing.set(null);
          // Une nouvelle offre arrive en tête de la première page.
          this.refresh(current === 'new' ? 1 : this.list.page());
          this.dialog.success("Votre offre a été envoyée à l'administrateur pour validation.");
        },
        error: (error) => {
          this.saving.set(false);
          this.dialog.apiError(error);
        },
      });
  }

  protected async remove(offer: ApiOffer): Promise<void> {
    const confirmed = await this.dialog.confirm(`Supprimer l'offre « ${offer.title} » ?`, {
      action: 'Supprimer',
      tone: 'danger',
    });
    if (!confirmed) return;
    this.api.remove(offer.id).subscribe({
      next: () => this.refresh(this.list.page()),
      error: (error) => this.dialog.apiError(error),
    });
  }

  private refresh(page: number): void {
    this.list.goTo(page);
    this.loadStats();
  }

  private loadStats(): void {
    this.api.mineStats().subscribe({
      next: (stats) => this.counts.set(stats),
      error: (error) => this.dialog.apiError(error),
    });
  }
}
