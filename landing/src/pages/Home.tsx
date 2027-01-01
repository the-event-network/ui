import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiCompass,
  FiUsers,
  FiMessageCircle,
  FiUser,
  FiGlobe,
} from "react-icons/fi";
import { FaAndroid } from "react-icons/fa";
import { MdArrowUpward } from "react-icons/md";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StoreCta from "../components/StoreCta";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/translations";

const features: {
  icon: JSX.Element;
  cls: string;
  title: TranslationKey;
  desc: TranslationKey;
}[] = [
  {
    icon: <FiCalendar />,
    cls: "feature-icon-purple",
    title: "home.feature1Title",
    desc: "home.feature1Desc",
  },
  {
    icon: <FiCompass />,
    cls: "feature-icon-pink",
    title: "home.feature2Title",
    desc: "home.feature2Desc",
  },
  {
    icon: <FiUsers />,
    cls: "feature-icon-rose",
    title: "home.feature3Title",
    desc: "home.feature3Desc",
  },
  {
    icon: <FiMessageCircle />,
    cls: "feature-icon-purple",
    title: "home.feature4Title",
    desc: "home.feature4Desc",
  },
  {
    icon: <FiUser />,
    cls: "feature-icon-pink",
    title: "home.feature5Title",
    desc: "home.feature5Desc",
  },
  {
    icon: <FiGlobe />,
    cls: "feature-icon-rose",
    title: "home.feature6Title",
    desc: "home.feature6Desc",
  },
];

export default function Home() {
  const { t } = useLanguage();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 1000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="page-layout">
      <div className="bg-grid" />
      <div className="glow-orb glow-orb-1" />
      <div className="glow-orb glow-orb-2" />
      <Navbar />

      <main>
        <section className="hero">
          <div className="container">
            <div className="hero-content">
              <div className="hero-text">
                <div className="hero-badge">
                  <span className="hero-badge-dot" />
                  {t("home.badge")}
                </div>
                <h1
                  className="hero-title"
                  style={{
                    transform: "scaleX(1.15) scaleY(1.2)",
                    transformOrigin: "top left",
                    marginBottom: "2.5rem",
                  }}
                >
                  {t("home.heroTitleBefore")}
                  <span className="hero-title-highlight">
                    {t("home.heroTitleHighlight")}
                  </span>
                </h1>
                <p className="hero-subtitle">{t("home.heroSubtitle")}</p>
                <div className="hero-actions">
                  <a
                    href="/apk/the-event-network.apk"
                    className="btn btn-primary"
                  >
                    <FaAndroid /> {t("home.downloadAndroid")}
                  </a>
                  <StoreCta />
                  <Link to="/about" className="btn btn-outline">
                    {t("home.learnMore")}
                  </Link>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-glow-ring" />
                <img
                  src="/img/mobile.png"
                  alt={t("home.heroImageAlt")}
                  className="hero-phone"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-header">
              <p className="section-label">{t("home.featuresLabel")}</p>
              <h2
                className="section-title"
                style={{
                  transform: "scaleX(1.15) scaleY(1.2)",
                  transformOrigin: "top center",
                  marginBottom: "1.75rem",
                }}
              >
                {t("home.featuresTitle")}
              </h2>
              <p className="section-desc">{t("home.featuresDesc")}</p>
            </div>
            <div className="features-grid">
              {features.map((f) => (
                <div className="feature-card" key={f.title}>
                  <div className={`feature-icon ${f.cls}`}>{f.icon}</div>
                  <h3 className="feature-title">{t(f.title)}</h3>
                  <p className="feature-desc">{t(f.desc)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="cta-banner">
              <h2
                className="cta-banner-title"
                style={{
                  transform: "scaleX(1.15) scaleY(1.2)",
                  transformOrigin: "top center",
                  marginBottom: "1.75rem",
                }}
              >
                {t("home.ctaTitle")}
              </h2>
              <p className="cta-banner-desc">{t("home.ctaDesc")}</p>
              <div className="cta-banner-actions">
                <a
                  href="/apk/the-event-network.apk"
                  className="btn btn-primary"
                >
                  <FaAndroid /> {t("home.getAndroidApp")}
                </a>
                <StoreCta />
                <a href="/app" className="btn btn-outline">
                  {t("home.openWebApp")}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <button
        className={`scroll-top${showTop ? " visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("home.backToTop")}
      >
        <MdArrowUpward />
      </button>
    </div>
  );
}
