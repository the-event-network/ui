import { FaGooglePlay } from "react-icons/fa";
import { resolvePlayStoreUrl } from "../config/store";
import { useLanguage } from "../i18n/LanguageContext";

export default function StoreCta() {
  const { t } = useLanguage();
  const storeUrl = resolvePlayStoreUrl(import.meta.env.VITE_PLAY_STORE_URL);

  if (!storeUrl) {
    return (
      <span className="store-cta-pending">
        <FaGooglePlay /> {t("store.comingSoon")}
      </span>
    );
  }

  return (
    <a
      className="store-cta-link"
      href={storeUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <FaGooglePlay /> {t("store.getItOnGooglePlay")}
    </a>
  );
}
