import { getLocales } from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import es from "./locales/es.json";

export type Language = "en" | "es";

export const LANGUAGES: Language[] = ["en", "es"];
export const LANGUAGE_STORAGE_KEY = "language";

export function normalizeLanguage(value: unknown): Language {
  return value === "es" ? "es" : "en";
}

export function getDeviceLanguage(): Language {
  const locales = getLocales();
  const code = locales[0]?.languageCode ?? "";
  return code.toLowerCase().startsWith("es") ? "es" : "en";
}

export function resolveLanguage(
  stored: unknown,
  userLanguage: unknown,
  device: Language = getDeviceLanguage(),
): Language {
  if (stored === "en" || stored === "es") return stored;
  if (userLanguage === "en" || userLanguage === "es") return userLanguage;
  return device;
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    lng: getDeviceLanguage(),
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
}

export async function loadStoredLanguage(): Promise<Language | null> {
  const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  return stored === "en" || stored === "es" ? stored : null;
}

export async function persistLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}

export async function clearStoredLanguage(): Promise<void> {
  await AsyncStorage.removeItem(LANGUAGE_STORAGE_KEY);
}

export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
}

export async function initLanguagePreference(): Promise<void> {
  const stored = await loadStoredLanguage();
  if (stored) await changeLanguage(stored);
}

export async function applyUserLanguage(
  userLanguage: unknown,
): Promise<Language> {
  const stored = await loadStoredLanguage();
  const next = resolveLanguage(stored, userLanguage, i18n.language as Language);
  if (next !== i18n.language) await changeLanguage(next);
  return next;
}

export function currentLanguage(): Language {
  return normalizeLanguage(i18n.language);
}

export default i18n;
