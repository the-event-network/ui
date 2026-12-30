import { useLanguage } from "../i18n/LanguageContext";
import LanguageToggle from "./LanguageToggle";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <p className="footer-logo">{t("common.appName")}</p>
        <p className="footer-copy">
          {t("footer.copy", { year: String(new Date().getFullYear()) })}
        </p>
        <LanguageToggle />
      </div>
    </footer>
  );
}
