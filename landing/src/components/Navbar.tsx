import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { useLanguage } from "../i18n/LanguageContext";
import LanguageToggle from "./LanguageToggle";

export default function Navbar() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 5);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  return (
    <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
      <div className="container navbar-inner">
        <NavLink to="/" className="nav-logo" onClick={close}>
          {t("common.appName")}
        </NavLink>
        <button
          className="nav-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? t("nav.closeMenu") : t("nav.toggleMenu")}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
        <ul className={`nav-links${open ? " open" : ""}`}>
          <li>
            <NavLink to="/" end onClick={close}>
              {t("nav.home")}
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" onClick={close}>
              {t("nav.about")}
            </NavLink>
          </li>
          <li>
            <a href="/app" onClick={close}>
              {t("nav.openWebApp")}
            </a>
          </li>
          <li>
            <NavLink to="/download" className="nav-cta" onClick={close}>
              {t("nav.download")}
            </NavLink>
          </li>
          <li>
            <LanguageToggle />
          </li>
        </ul>
      </div>
    </nav>
  );
}
