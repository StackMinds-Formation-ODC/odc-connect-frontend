/** Retire les séparateurs saisis par l'utilisateur : « +226 70-00.00 00 » → « +22670000000 ». */
export const normalizePhone = (value: string): string => value.replace(/[\s().-]/g, '');

/** Même format que celui attendu par l'API. */
export const isPhone = (value: string): boolean => /^\+?[0-9]{8,19}$/.test(normalizePhone(value));
