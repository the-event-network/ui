import type { LegalDocument } from "../i18n/legal/types";
import Backdrop from "./Backdrop";
import Footer from "./Footer";
import LegalSection from "./LegalSection";
import Navbar from "./Navbar";

export default function LegalLayout({
  content,
  lastUpdated,
}: {
  content: LegalDocument;
  lastUpdated: string;
}) {
  return (
    <div className="page-layout">
      <Backdrop />
      <Navbar />

      <main>
        <div className="container">
          <article className="legal-page">
            <header className="legal-header">
              <h1 className="page-hero-title legal-title">{content.title}</h1>
              <p className="legal-updated">{lastUpdated}</p>
              <p className="legal-intro">{content.intro}</p>
            </header>
            {Object.entries(content.sections).map(([key, section]) => (
              <LegalSection key={key} section={section} />
            ))}
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
