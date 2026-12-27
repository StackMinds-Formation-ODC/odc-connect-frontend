import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AccountStore } from '../../services/account-store.service';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { compressPhoto } from '../../utils/compress-photo';
import { completionMessage, profileCompletion } from '../../utils/profile-completion';

@Component({
  selector: 'app-profile-section',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-section.html',
})
export class ProfileSection {
  private readonly store = inject(AccountStore);

  private readonly profiles = inject(ParticipantProfileService);

  protected readonly account = this.profiles.profile;
  protected readonly editable = this.profiles.editable;
  protected readonly editing = signal(false);
  protected readonly newPhoto = signal<string | null>(null);
  protected readonly levels = [
    'BEPC',
    'BAC',
    'BTS / DUT',
    'Licence',
    'Master',
    'Doctorat',
    'Autre',
  ];
  protected readonly completion = computed(() => {
    const account = this.account();
    return account ? (account.completion ?? profileCompletion(account)) : 0;
  });
  protected readonly message = computed(() => completionMessage(this.completion()));

  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    city: '',
    education: '',
    level: '',
    skills: '',
    experience: '',
    bio: '',
  });

  protected edit(): void {
    const account = this.account();
    if (!account) return;
    this.form.reset();
    this.form.patchValue(account);
    this.newPhoto.set(null);
    this.editing.set(true);
  }

  protected cancel(): void {
    this.newPhoto.set(null);
    this.editing.set(false);
  }

  protected async pickPhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Format non autorisé. Choisissez une image JPG, PNG ou WEBP.');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('La photo ne doit pas dépasser 5 Mo.');
      input.value = '';
      return;
    }
    try {
      this.newPhoto.set(await compressPhoto(file));
    } catch (error) {
      alert((error as Error).message);
      input.value = '';
    }
  }

  protected save(): void {
    const account = this.store.reload();
    if (!account || account.status !== 'approved') {
      alert('Impossible de modifier ce profil.');
      return;
    }
    const raw = this.form.getRawValue();
    const values = Object.fromEntries(
      Object.entries(raw).map(([key, value]) => [key, value.trim()]),
    ) as typeof raw;

    if (!values.firstName || !values.lastName) {
      alert('Le nom et le prénom sont obligatoires.');
      return;
    }
    if (!values.phone && !values.email) {
      alert('Veuillez renseigner au moins un numéro de téléphone ou une adresse e-mail.');
      return;
    }
    try {
      this.store.save({
        ...account,
        ...values,
        profilePhoto: this.newPhoto() ?? account.profilePhoto,
      });
    } catch {
      alert("Impossible d'enregistrer : l'espace de stockage du navigateur est plein.");
      return;
    }
    this.editing.set(false);
    alert('Votre profil a été mis à jour avec succès !');
  }
}
