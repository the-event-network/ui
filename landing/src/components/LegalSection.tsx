import type { LegalSectionContent } from "../i18n/legal/types";
import LegalBlockView from "./LegalBlockView";

export default function LegalSection({
  section,
}: {
  section: LegalSectionContent;
}) {
  return (
    <section className="legal-section">
      <h2 className="legal-section-title">{section.heading}</h2>
      {Object.entries(section.blocks).map(([key, block]) => (
        <LegalBlockView key={key} block={block} />
      ))}
    </section>
  );
}
