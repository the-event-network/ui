import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  dictionaries,
  type Language,
  type TranslationKey,
} from "./translations";

const STORAGE_KEY = "landing-language";
let memoryLanguage: Language | null = null;

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): string | null {
  if (typeof window === "undefined") return memoryLanguage;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memoryLanguage;
  } catch {
    return memoryLanguage;
  }
}

function storeLanguage(language: Language): void {
  memoryLanguage = language;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    memoryLanguage = language;
  }
}

function detectLanguage(): Language {
  const stored = readStoredLanguage();
  if (stored === "en" || stored === "es") return stored;
  if (typeof window !== "undefined") {
    const browser = window.navigator.language || "";
    if (browser.toLowerCase().startsWith("es")) return "es";
  }
  return "en";
}

function interpolate(
  template: string,
  params?: Record<string, string>,
): string {
  if (!params) return template;
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`{{${key}}}`, value),
    template,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() =>
    detectLanguage(),
  );

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string>) =>
      interpolate(dictionaries[language][key], params),
    [language],
  );

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    storeLanguage(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t("meta.title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("meta.description"));
  }, [language, t]);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
