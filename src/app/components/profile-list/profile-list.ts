import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { ProfileField, ProfileItem, ProfileListConfig } from '../../data/profile-lists';
import { API_URL } from '../../services/api';
import { DialogService } from '../../services/dialog.service';

/** Une liste du profil (compétences, expériences…) : affichage, ajout, modification, retrait. */
@Component({
  selector: 'app-profile-list',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-list.html',
  styleUrl: './profile-list.css',
})
export class ProfileList implements OnInit {
  private readonly dialog = inject(DialogService);
  private readonly http = inject(HttpClient);

  readonly config = input.required<ProfileListConfig>();
  readonly changed = output<void>();

  protected readonly items = signal<ProfileItem[]>([]);
  /** Formulaire ouvert, `null` sinon. */
  protected readonly form = signal<FormRecord<FormControl<string>> | null>(null);
  protected readonly sending = signal(false);
  protected readonly suggestions = signal<string[]>([]);
  /** Titre de l'élément modifié, vide pour un ajout. */
  protected readonly editedTitle = signal('');
  private editedId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  protected open(item?: ProfileItem): void {
    this.editedId = item?.id ?? null;
    this.editedTitle.set(item ? this.config().view(item).title : '');
    const controls = this.config().fields.map((field) => [
      field.name,
      new FormControl(this.toInput(field, item?.[field.name]), { nonNullable: true }),
    ]);
    this.form.set(new FormRecord<FormControl<string>>(Object.fromEntries(controls)));
    this.loadSuggestions();
  }

  /** Segments d'une jauge : vrai pour les segments remplis. */
  protected segments(meter: { value: number; max: number }): boolean[] {
    return Array.from({ length: meter.max }, (_, index) => index < meter.value);
  }

  protected close(): void {
    this.form.set(null);
  }

  protected save(): void {
    const values = this.form()!.getRawValue();
    const fields = this.config().fields;
    const missing = fields.some((field) => field.required && !String(values[field.name]).trim());
    if (missing) {
      this.dialog.warning('Veuillez remplir les champs marqués d’un astérisque.');
      return;
    }
    const payload = Object.fromEntries(
      fields.map((field) => [field.name, this.toPayload(field, values[field.name])]),
    );
    const request =
      this.editedId === null
        ? this.http.post(this.url(), payload)
        : this.http.put(`${this.url()}/${this.editedId}`, payload);
    this.sending.set(true);
    request.subscribe({
      next: () => {
        this.sending.set(false);
        this.close();
        this.refresh();
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        this.dialog.apiError(error);
      },
    });
  }

  protected async remove(item: ProfileItem): Promise<void> {
    const confirmed = await this.dialog.confirm(
      `Retirer « ${this.config().view(item).title} » de votre profil ?`,
      { action: 'Retirer', tone: 'danger' },
    );
    if (!confirmed) return;
    this.http.delete(`${this.url()}/${item.id}`).subscribe({
      next: () => this.refresh(),
      error: (error: HttpErrorResponse) => this.dialog.apiError(error),
    });
  }

  private url(): string {
    return `${API_URL}/participants/me/${this.config().resource}`;
  }

  private refresh(): void {
    this.load();
    this.changed.emit();
  }

  private load(): void {
    this.http.get<ProfileItem[]>(this.url()).subscribe({
      next: (items) => this.items.set(items),
      error: (error: HttpErrorResponse) => this.dialog.apiError(error),
    });
  }

  private loadSuggestions(): void {
    const source = this.config().fields.find((field) => field.suggestions)?.suggestions;
    if (!source) return;
    this.http.get<{ name: string }[]>(`${API_URL}${source}`).subscribe({
      next: (list) => this.suggestions.set(list.map((entry) => entry.name)),
      // Sans suggestions, la saisie reste libre.
      error: () => this.suggestions.set([]),
    });
  }

  private toInput(field: ProfileField, value: string | number | null | undefined): string {
    const text = String(value ?? '');
    return field.type === 'month' ? text.slice(0, 7) : text;
  }

  private toPayload(field: ProfileField, value: string): string | number | null {
    const text = String(value ?? '').trim();
    if (!text) return null;
    if (field.type === 'month') return `${text}-01`;
    return field.numeric ? Number(text) : text;
  }
}
