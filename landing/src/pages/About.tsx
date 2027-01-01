import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiUsers,
  FiMessageCircle,
  FiCompass,
} from "react-icons/fi";
import { FaAndroid } from "react-icons/fa";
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
    title: "about.feature1Title",
    desc: "about.feature1Desc",
  },
  {
    icon: <FiUsers />,
    cls: "feature-icon-pink",
    title: "about.feature2Title",
    desc: "about.feature2Desc",
  },
  {
    icon: <FiMessageCircle />,
    cls: "feature-icon-rose",
    title: "about.feature3Title",
    desc: "about.feature3Desc",
  },
  {
    icon: <FiCompass />,
    cls: "feature-icon-purple",
    title: "about.feature4Title",
    desc: "about.feature4Desc",
  },
];

export default function About() {
  const { t } = useLanguage();

  return (
    <div className="page-layout">
      <div className="bg-grid" />
      <div className="glow-orb glow-orb-1" />
      <div className="glow-orb glow-orb-2" />
      <Navbar />

      <main>
        <div className="container">
          <div className="page-hero">
            <p className="section-label">{t("about.label")}</p>
            <h1 className="page-hero-title">{t("about.title")}</h1>
            <p className="page-hero-desc">{t("about.desc")}</p>
          </div>

          <section className="section" style={{ paddingTop: 0 }}>
            <div className="feature-rows">
              {features.map((f) => (
                <div className="feature-row" key={f.title}>
                  <div className={`feature-row-icon ${f.cls}`}>{f.icon}</div>
                  <div>
                    <h2 className="feature-row-title">{t(f.title)}</h2>
                    <p className="feature-row-desc">{t(f.desc)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="cta-banner">
              <h2 className="cta-banner-title">{t("about.ctaTitle")}</h2>
              <p className="cta-banner-desc">{t("about.ctaDesc")}</p>
              <div className="cta-banner-actions">
                <a
                  href="/apk/the-event-network.apk"
                  className="btn btn-primary"
                >
                  <FaAndroid /> {t("about.downloadAndroid")}
                </a>
                <StoreCta />
                <Link to="/" className="btn btn-outline">
                  {t("about.backHome")}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
