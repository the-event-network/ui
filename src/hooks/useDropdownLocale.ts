import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { normalizeLanguage } from "@/i18n";

export interface DropdownTranslation {
  PLACEHOLDER: string;
  SEARCH_PLACEHOLDER: string;
  SELECTED_ITEMS_COUNT_TEXT: string;
  NOTHING_TO_SHOW: string;
}

export function useDropdownLocale(): {
  language: "EN" | "ES";
  translation: DropdownTranslation;
} {
  const { t, i18n } = useTranslation();
  const language = normalizeLanguage(i18n.language) === "es" ? "ES" : "EN";

  const translation = useMemo(
    () => ({
      PLACEHOLDER: t("common.selectItems"),
      SEARCH_PLACEHOLDER: t("common.searchPlaceholder"),
      SELECTED_ITEMS_COUNT_TEXT: t("common.selectedItems"),
      NOTHING_TO_SHOW: t("common.noResults"),
    }),
    [t],
  );

  return { language, translation };
}
