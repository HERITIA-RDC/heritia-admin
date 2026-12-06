export type DateInput =
  | Date
  | string
  | number;

interface DateFormatterOptions {
  locale?: string;
  format?: Intl.DateTimeFormatOptions;
}

const defaultDateFormat = {
  dateStyle: "medium",
} as const satisfies Intl.DateTimeFormatOptions;

const defaultDateTimeFormat = {
  dateStyle: "medium",
  timeStyle: "short",
} as const satisfies Intl.DateTimeFormatOptions;

// Les API natives suffisent pour maintenir un affichage français cohérent.
export function formatDate(
  value: DateInput,
  options: DateFormatterOptions = {},
): string {
  const {
    locale = "fr-FR",
    format = defaultDateFormat,
  } = options;

  return new Intl.DateTimeFormat(
    locale,
    format,
  ).format(new Date(value));
}

export function formatDateTime(
  value: DateInput,
  options: DateFormatterOptions = {},
): string {
  const {
    locale = "fr-FR",
    format = defaultDateTimeFormat,
  } = options;

  return new Intl.DateTimeFormat(
    locale,
    format,
  ).format(new Date(value));
}
