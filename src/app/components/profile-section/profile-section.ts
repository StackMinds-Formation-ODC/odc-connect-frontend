import { HttpErrorResponse } from '@angular/common/http';
import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { PROFILE_LISTS } from '../../data/profile-lists';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { apiMessage } from '../../services/registration.service';
import { compressPhoto } from '../../utils/compress-photo';
import { completionMessage, profileCompletion } from '../../utils/profile-completion';
import { ProfileList } from '../profile-list/profile-list';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-profile-section',
  imports: [ReactiveFormsModule, ProfileList],
  templateUrl: './profile-section.html',
  styleUrl: './profile-section.css',
  // Les styles couvrent aussi les listes (app-profile-list).
  encapsulation: ViewEncapsulation.None,
})
export class ProfileSection {
  private readonly profiles = inject(ParticipantProfileService);

  protected readonly account = this.profiles.profile;
  protected readonly editable = this.profiles.editable;
  protected readonly lists = PROFILE_LISTS;
  protected readonly editing = signal(false);
  protected readonly message = signal('');
  protected readonly sending = signal(false);
  protected readonly completion = computed(() => {
    const account = this.account();
    return account ? (account.completion ?? profileCompletion(account)) : 0;
  });
  protected readonly completionText = computed(() => completionMessage(this.completion()));

  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: '',
    lastName: '',
    job: '',
    email: '',
    whatsappPhone: '',
    city: '',
    githubUrl: '',
    linkedinUrl: '',
    centerOfInterest: '',
    bio: '',
  });

  protected edit(): void {
    const account = this.account();
    if (!account) return;
    this.form.reset();
    this.form.patchValue(account);
    this.message.set('');
    this.editing.set(true);
  }

  protected cancel(): void {
    this.editing.set(false);
  }

  protected save(): void {
    const values = this.form.getRawValue();
    if (!values.firstName.trim() || !values.lastName.trim() || !values.email.trim()) {
      this.message.set('Le prénom, le nom et l’adresse e-mail sont obligatoires.');
      return;
    }
    this.sending.set(true);
    this.profiles.update(values).subscribe({
      next: () => {
        this.sending.set(false);
        this.editing.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        this.message.set(apiMessage(error));
      },
    });
  }

  protected async pickPhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Format non autorisé. Choisissez une image JPG, PNG ou WEBP.');
      return;
    }
    try {
      const reduced = await (await fetch(await compressPhoto(file))).blob();
      this.profiles.upload('photo', reduced).subscribe({ error: (error) => this.fail(error) });
    } catch (error) {
      alert((error as Error).message);
    }
  }

  protected pickCv(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' || file.size > MAX_FILE_BYTES) {
      alert('Le CV doit être un fichier PDF de 5 Mo au maximum.');
      return;
    }
    this.profiles.upload('cv', file).subscribe({ error: (error) => this.fail(error) });
  }

  protected downloadCv(): void {
    this.profiles.download('cv').subscribe({
      next: (blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'cv.pdf';
        link.click();
        URL.revokeObjectURL(link.href);
      },
      // Le corps de l'erreur est un Blob : message fixe.
      error: () => alert('Impossible de télécharger ce CV. Envoyez-le à nouveau.'),
    });
  }

  /** Les compétences entrent dans le score calculé par le serveur. */
  protected refresh(): void {
    this.profiles.refresh().subscribe({ error: (error) => this.fail(error) });
  }

  private fail(error: HttpErrorResponse): void {
    if (error.status !== 401) alert(apiMessage(error));
  }
}
