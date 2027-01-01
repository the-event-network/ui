import LegalLayout from "../components/LegalLayout";
import { useLanguage } from "../i18n/LanguageContext";
import { legalDocuments } from "../i18n/legal";

export default function AccountDeletion() {
  const { language } = useLanguage();
  const { accountDeletion, lastUpdated } = legalDocuments[language];

  return <LegalLayout content={accountDeletion} lastUpdated={lastUpdated} />;
}
