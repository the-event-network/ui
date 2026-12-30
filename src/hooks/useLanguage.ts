import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { editUser } from "@/services/user";
import { updateUser } from "@/state/user";
import { RootState } from "@/state/store";
import {
  Language,
  changeLanguage,
  clearStoredLanguage,
  currentLanguage,
  getDeviceLanguage,
  normalizeLanguage,
  persistLanguage,
} from "@/i18n";
import handleError from "@/utils/handleError";

export function useLanguage() {
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const userId = useSelector((state: RootState) => state.user._id);
  const language: Language = normalizeLanguage(
    i18n.language ?? currentLanguage(),
  );

  const setLanguage = useCallback(
    async (next: Language | "") => {
      if (next === "") {
        await clearStoredLanguage();
        await changeLanguage(getDeviceLanguage());
        if (!userId) return;
        try {
          await editUser({ language: "" });
          dispatch(updateUser({ language: null }));
        } catch (err) {
          handleError(err);
        }
        return;
      }

      await persistLanguage(next);
      await changeLanguage(next);
      if (!userId) return;
      try {
        await editUser({ language: next });
        dispatch(updateUser({ language: next }));
      } catch (err) {
        handleError(err);
      }
    },
    [dispatch, userId],
  );

  return { language, setLanguage };
}

export default useLanguage;
