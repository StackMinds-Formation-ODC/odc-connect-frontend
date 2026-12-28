import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SEEDS = join(__dirname, '../../../odc-connect-backend/src/main/resources/db/seed/dev');
const phonesIn = (file: string): string[] =>
  [...readFileSync(join(SEEDS, file), 'utf8').matchAll(/'(\d{8})'/g)].map((match) => match[1]);

const taken = new Set(phonesIn('R__020_seed_participants.sql'));
const free = phonesIn('R__010_seed_vivier.sql').filter((phone) => !taken.has(phone));

/** Numéro du vivier sans compte ; tiré au hasard, le worker repartant de zéro après un échec. */
export function freePhone(): string {
  if (!free.length) throw new Error('Plus de numéro libre dans le vivier');
  return free.splice(Math.floor(Math.random() * free.length), 1)[0];
}
