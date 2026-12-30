import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/state/store";
import { Language, currentLanguage, normalizeLanguage } from "@/i18n";
import { applyLanguagePreference } from "@/utils/languagePreference";

export function useLanguage() {
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const userId = useSelector((state: RootState) => state.user._id);
  const language: Language = normalizeLanguage(
    i18n.language ?? currentLanguage(),
  );

  const setLanguage = useCallback(
    async (next: Language | "") => {
      await applyLanguagePreference(next, dispatch, userId);
    },
    [dispatch, userId],
  );

  return { language, setLanguage };
}

export default useLanguage;
