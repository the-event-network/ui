import { useLanguage } from "../i18n/LanguageContext";
import type { Language } from "../i18n/translations";

const OPTIONS: { value: Language; key: "lang.english" | "lang.spanish" }[] = [
  { value: "en", key: "lang.english" },
  { value: "es", key: "lang.spanish" },
];

export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="lang-toggle" role="group" aria-label={t("nav.language")}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`lang-option${language === option.value ? " active" : ""}`}
          onClick={() => setLanguage(option.value)}
          aria-pressed={language === option.value}
        >
          {t(option.key)}
        </button>
      ))}
    </div>
  );
}
