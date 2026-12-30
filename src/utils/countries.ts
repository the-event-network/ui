import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
import esLocale from "i18n-iso-countries/langs/es.json";
import { Language, normalizeLanguage } from "@/i18n";

countries.registerLocale(enLocale);
countries.registerLocale(esLocale);

export interface CountryOption {
  code: string;
  name: string;
}

const cache: Partial<Record<Language, CountryOption[]>> = {};

export function getCountryName(
  code: string | null | undefined,
  language?: string,
): string {
  if (!code) return "";
  const lang = normalizeLanguage(language);
  const name = countries.getName(code.toUpperCase(), lang);
  return name || code;
}

export function isValidCountryCode(code: string | null | undefined): boolean {
  if (!code || typeof code !== "string") return false;
  return countries.isValid(code.toUpperCase());
}

export function getCountries(language?: string): CountryOption[] {
  const lang = normalizeLanguage(language);
  const cached = cache[lang];
  if (cached) return cached;

  const names = countries.getNames(lang);
  const list = Object.entries(names)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  cache[lang] = list;
  return list;
}
