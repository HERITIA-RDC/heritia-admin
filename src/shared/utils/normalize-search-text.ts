/**
 * Normalise les accents, la casse et les espaces avant une comparaison locale.
 */
export function normalizeSearchText(
  value: string,
): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .trim()
    .replace(/\s+/g, " ");
}
