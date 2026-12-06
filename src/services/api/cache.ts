export function replaceById<T extends { id: string }>(
  items: readonly T[],
  item: T,
): readonly T[] {
  const exists = items.some((current) => current.id === item.id);
  return exists
    ? items.map((current) => current.id === item.id ? item : current)
    : [item, ...items];
}

export function emitDataEvent(name: string): void {
  window.dispatchEvent(new CustomEvent(name));
}
