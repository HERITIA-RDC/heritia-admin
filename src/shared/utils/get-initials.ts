/**
 * Transforme un nom complet en initiales utilisables lorsqu'aucune image
 * de profil ou d'institution n'est disponible.
 */
export function getInitials(
  name: string,
): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "";
  }

  const selectedWords = words.length === 1
    ? words
    : [
        words[0],
        words[words.length - 1],
      ];

  return selectedWords
    .map((word) => word.charAt(0))
    .join("")
    .toLocaleUpperCase("fr");
}
