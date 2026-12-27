import { Profile } from '../models/account.model';

export function profileCompletion(account: Profile): number {
  const fields = [
    account.firstName,
    account.lastName,
    account.phone,
    account.email,
    account.city,
    account.education,
    account.level,
    account.skills,
    account.experience,
    account.bio,
    account.profilePhoto,
  ];
  return Math.round((fields.filter((value) => value?.trim()).length / fields.length) * 100);
}

export function completionMessage(percentage: number): string {
  if (percentage === 100) return 'Félicitations ! Votre profil est complet.';
  if (percentage >= 70) return 'Très bien ! Encore quelques informations à renseigner.';
  if (percentage >= 40) return 'Bon début ! Continuez à compléter votre profil.';
  return "Complétez votre profil pour attirer l'attention des recruteurs.";
}
