export const initials = (p: { firstName: string; lastName: string }): string =>
  (p.firstName.charAt(0) + p.lastName.charAt(0)).toUpperCase();
