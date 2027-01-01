import type { LegalBlock } from "../i18n/legal/types";

export default function LegalBlockView({ block }: { block: LegalBlock }) {
  if (typeof block === "string") {
    return <p className="legal-paragraph">{block}</p>;
  }

  return (
    <ul className="legal-list">
      {block.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
