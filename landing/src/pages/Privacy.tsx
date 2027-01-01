import LegalLayout from "../components/LegalLayout";
import { useLanguage } from "../i18n/LanguageContext";
import { legalDocuments } from "../i18n/legal";

export default function Privacy() {
  const { language } = useLanguage();
  const { privacy, lastUpdated } = legalDocuments[language];

  return <LegalLayout content={privacy} lastUpdated={lastUpdated} />;
}
