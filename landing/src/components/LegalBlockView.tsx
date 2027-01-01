import type { ReactNode } from "react";
import { SUPPORT_EMAIL } from "../config/site";
import {
  EMAIL_TOKEN,
  type EmailLinkBlock,
  type LegalBlock,
} from "../i18n/legal/types";

function isEmailLinkBlock(block: LegalBlock): block is EmailLinkBlock {
  return typeof block === "object" && "emailLink" in block;
}

function renderEmailLink(template: string): ReactNode[] {
  return template.split(EMAIL_TOKEN).flatMap((part, index) =>
    index === 0
      ? [part]
      : [
          <a
            key={index}
            className="legal-link"
            href={`mailto:${SUPPORT_EMAIL}`}
          >
            {SUPPORT_EMAIL}
          </a>,
          part,
        ],
  );
}

export default function LegalBlockView({ block }: { block: LegalBlock }) {
  if (typeof block === "string") {
    return <p className="legal-paragraph">{block}</p>;
  }

  if (isEmailLinkBlock(block)) {
    return (
      <p className="legal-paragraph">{renderEmailLink(block.emailLink)}</p>
    );
  }

  return (
    <ul className="legal-list">
      {block.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
