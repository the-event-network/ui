import axios from "axios";
import { toast } from "react-toastify";
import store from "@/state/store";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "The request timed out. Please try again.";
    }

    if (!error.response) {
      return "Couldn't reach the server. Try again.";
    }

    if (error.response.status >= 500) {
      return "The server had a problem. Please try again.";
    }

    const data: unknown = error.response.data;
    if (
      data &&
      typeof data === "object" &&
      typeof (data as { message?: unknown }).message === "string"
    ) {
      return (data as { message: string }).message;
    }

    return FALLBACK_MESSAGE;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return FALLBACK_MESSAGE;
}

export function getLoginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    const data: unknown = error.response.data;
    if (
      data &&
      typeof data === "object" &&
      typeof (data as { message?: unknown }).message === "string"
    ) {
      return (data as { message: string }).message;
    }
    return "Invalid username or password.";
  }
  return getErrorMessage(error);
}

export interface HandleErrorOptions {
  /**
   * Opt-in silence for callers that know the session-expiry banner already
   * explains the failure. Defaults to false so normal errors (wrong password,
   * timeout, proxy 5xx) are never hidden.
   */
  silentOnSessionExpired?: boolean;
}

interface SessionExpiryError {
  __sessionExpired?: boolean;
}

function isSessionExpiryError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as SessionExpiryError).__sessionExpired === true
  );
}

export default function handleError(
  error: unknown,
  options: HandleErrorOptions = {},
): void {
  // Only the exact error that triggered the session expiry is silent; every
  // other error still surfaces, even while the expired banner is visible.
  if (isSessionExpiryError(error)) return;
  if (
    options.silentOnSessionExpired &&
    store.getState().common.sessionExpired
  ) {
    return;
  }
  toast.error(getErrorMessage(error));
}
