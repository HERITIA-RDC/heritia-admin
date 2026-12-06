/**
 * Représente une permission granulaire sous la forme `domaine.action`.
 * Le contrat reste extensible tant que la liste officielle n'est pas figée.
 */
export type Permission = `${string}.${string}`;

export interface Role {
  id: string;
  name: string;
  permissions: readonly Permission[];
}
