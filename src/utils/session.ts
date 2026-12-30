import store from "@/state/store";
import { clearUser } from "@/state/user";
import { setSessionExpired } from "@/state/common";
import tokenStorage from "@/utils/tokenStorage";

let expiring = false;

export async function expireSession(): Promise<void> {
  if (expiring || store.getState().common.sessionExpired) return;

  expiring = true;
  try {
    await tokenStorage.remove();
    store.dispatch(clearUser());
    store.dispatch(setSessionExpired());
  } finally {
    expiring = false;
  }
}
