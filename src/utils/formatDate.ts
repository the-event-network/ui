import { normalizeLanguage } from "@/i18n";

function localeFor(language?: string): string {
  return normalizeLanguage(language) === "es" ? "es" : "en";
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | Date, language?: string): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";
  return new Intl.DateTimeFormat(localeFor(language), {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function fromDateToDateDescription(
  value: string | Date,
  language?: string,
): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value.slice(0, 10) : "";
  return new Intl.DateTimeFormat(localeFor(language), {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatDistance(distanceKm: number, language?: string): string {
  const locale = localeFor(language);
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: distanceKm < 10 ? 1 : 0,
  }).format(distanceKm);
  return `${formatted} km`;
}

export default formatDate;
