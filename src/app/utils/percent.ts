/** Part de `value` dans `total`, en pourcentage ; sous 10 %, une décimale. */
export function percent(value: number, total: number): string {
  const share = total ? (value / total) * 100 : 0;
  return `${share.toLocaleString('fr-FR', { maximumFractionDigits: share < 10 ? 1 : 0 })} %`;
}
