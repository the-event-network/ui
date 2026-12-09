import AsyncStorage from "@react-native-async-storage/async-storage";
import store from "@/state/store";
import { clearUser } from "@/state/user";
import { setSessionExpired } from "@/state/common";

let expiring = false;

/**
 * Clears the stored token and the in-memory session, and flags the UI so it can
 * show "session expired". Safe to call multiple times: once the session is
 * already flagged as expired it does nothing.
 */
export async function expireSession(): Promise<void> {
  if (expiring || store.getState().common.sessionExpired) return;

  expiring = true;
  try {
    await AsyncStorage.removeItem("token");
    store.dispatch(clearUser());
    store.dispatch(setSessionExpired());
  } finally {
    expiring = false;
  }
}
