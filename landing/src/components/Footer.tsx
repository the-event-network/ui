import { NavLink } from "react-router-dom";
import { SUPPORT_EMAIL } from "../config/site";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/translations";
import LanguageToggle from "./LanguageToggle";

const FOOTER_LINKS: { to: string; key: TranslationKey }[] = [
  { to: "/", key: "nav.home" },
  { to: "/about", key: "nav.about" },
  { to: "/download", key: "nav.download" },
  { to: "/privacy", key: "footer.privacy" },
  { to: "/terms", key: "footer.terms" },
  { to: "/account-deletion", key: "footer.accountDeletion" },
];

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <p className="footer-logo">{t("common.appName")}</p>
        <nav className="footer-links" aria-label={t("footer.navigation")}>
          {FOOTER_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className="footer-link"
            >
              {t(link.key)}
            </NavLink>
          ))}
        </nav>
        <p className="footer-support">
          {t("footer.support")}{" "}
          <a
            className="footer-link footer-email"
            href={`mailto:${SUPPORT_EMAIL}`}
          >
            {SUPPORT_EMAIL}
          </a>
        </p>
        <p className="footer-copy">
          {t("footer.copy", { year: String(new Date().getFullYear()) })}
        </p>
        <LanguageToggle />
      </div>
    </footer>
  );
}
