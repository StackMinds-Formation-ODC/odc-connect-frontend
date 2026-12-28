/** Ce qui empêche d'envoyer le changement de mot de passe, ou `null`. */
export function passwordProblem(
  current: string,
  password: string,
  confirmation: string,
): string | null {
  if (!current || !password || !confirmation) return 'Veuillez remplir tous les champs.';
  if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
  if (password !== confirmation) return 'Les deux mots de passe ne correspondent pas.';
  return null;
}
