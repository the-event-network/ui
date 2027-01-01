import { FaAndroid, FaGlobe } from "react-icons/fa";
import { FiDownload, FiCheck } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StoreCta from "../components/StoreCta";
import { useLanguage } from "../i18n/LanguageContext";

export default function Download() {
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
            <p className="section-label">{t("download.label")}</p>
            <h1 className="page-hero-title">{t("download.title")}</h1>
            <p className="page-hero-desc">{t("download.desc")}</p>
          </div>

          <section className="section" style={{ paddingTop: 0 }}>
            <div className="download-grid">
              <div className="download-card">
                <div className="download-card-icon feature-icon-purple">
                  <FaAndroid />
                </div>
                <span className="download-badge">
                  <FiCheck /> {t("download.free")}
                </span>
                <h2 className="download-card-title">
                  {t("download.androidTitle")}
                </h2>
                <p className="download-card-desc">
                  {t("download.androidDesc")}
                </p>
                <a
                  href="/apk/the-event-network.apk"
                  className="btn btn-primary"
                  download
                >
                  <FiDownload /> {t("download.downloadApk")}
                </a>
                <StoreCta />
              </div>

              <div className="download-card">
                <div className="download-card-icon feature-icon-pink">
                  <FaGlobe />
                </div>
                <span className="download-badge">
                  <FiCheck /> {t("download.noInstall")}
                </span>
                <h2 className="download-card-title">
                  {t("download.webTitle")}
                </h2>
                <p className="download-card-desc">{t("download.webDesc")}</p>
                <a href="/app" className="btn btn-outline">
                  <FaGlobe /> {t("download.openWebApp")}
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
