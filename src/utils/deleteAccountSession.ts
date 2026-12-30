import type { Dispatch, UnknownAction } from "redux";
import { deleteAccount } from "@/services/user";
import { clearSessionExpired, setRefresh } from "@/state/common";
import { clearUser } from "@/state/user";
import tokenStorage from "@/utils/tokenStorage";

export async function deleteAccountAndClear(
  dispatch: Dispatch<UnknownAction>,
): Promise<void> {
  await deleteAccount();
  await tokenStorage.remove();
  dispatch(clearUser());
  dispatch(clearSessionExpired());
  dispatch(setRefresh());
}
