import type { Dispatch, UnknownAction } from "redux";
import {
  Language,
  changeLanguage,
  clearStoredLanguage,
  getDeviceLanguage,
  persistLanguage,
} from "@/i18n";
import { editUser } from "@/services/user";
import { updateUser } from "@/state/user";
import handleError from "@/utils/handleError";

export async function applyLanguagePreference(
  next: Language | "",
  dispatch: Dispatch<UnknownAction>,
  userId: string,
): Promise<void> {
  if (next === "") {
    await clearStoredLanguage();
    await changeLanguage(getDeviceLanguage());
    if (!userId) return;
    dispatch(updateUser({ language: null }));
    try {
      await editUser({ language: "" });
    } catch (err) {
      handleError(err);
    }
    return;
  }

  await persistLanguage(next);
  await changeLanguage(next);
  if (!userId) return;
  dispatch(updateUser({ language: next }));
  try {
    await editUser({ language: next });
  } catch (err) {
    handleError(err);
  }
}
