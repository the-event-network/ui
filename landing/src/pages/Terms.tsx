import LegalLayout from "../components/LegalLayout";
import { useLanguage } from "../i18n/LanguageContext";
import { legalDocuments } from "../i18n/legal";

export default function Terms() {
  const { language } = useLanguage();
  const { terms, lastUpdated } = legalDocuments[language];

  return <LegalLayout content={terms} lastUpdated={lastUpdated} />;
}
