import axios from "axios";
import { toast } from "react-toastify";
import i18n from "@/i18n";
import store from "@/state/store";

const MESSAGE_KEYS: Record<string, string> = {
  "Invalid username or password": "errors.invalidCredentials",
  "Invalid country code": "errors.invalidCountry",
  "Invalid coordinates": "errors.invalidCoordinates",
  "Location could not be geocoded; provide latitude and longitude":
    "errors.geocodeFailed",
  "Invalid language": "errors.invalidLanguage",
  "Invalid body": "errors.invalidBody",
  "User not found": "errors.userNotFound",
  Unauthorized: "errors.unauthorized",
  "Too many login attempts, please try again later": "errors.tooManyLogin",
  "Too many signup attempts, please try again later": "errors.tooManySignup",
  "Too many requests, please try again later": "errors.tooManyRequests",
  "Internal server error": "errors.server",
};

function translate(key: string, params?: Record<string, string>): string {
  return params ? String(i18n.t(key, params)) : String(i18n.t(key));
}

function getApiMessage(error: unknown): string | null {
  if (!axios.isAxiosError(error)) return null;
  const data: unknown = error.response?.data;
  if (
    data &&
    typeof data === "object" &&
    typeof (data as { message?: unknown }).message === "string"
  ) {
    return (data as { message: string }).message;
  }
  return null;
}

function tKeyForMessage(message: string | null): string | null {
  if (!message) return null;
  return MESSAGE_KEYS[message] ?? null;
}

export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return translate("errors.timeout");
    }

    if (!error.response) {
      return translate("errors.network");
    }

    const status = error.response.status;
    const knownKey = tKeyForMessage(getApiMessage(error));

    if (status === 401) {
      return translate("errors.unauthorized");
    }

    if (status === 429) {
      return translate(knownKey ?? "errors.tooManyRequests");
    }

    if (status >= 500) {
      return translate("errors.server");
    }

    if (knownKey) return translate(knownKey);

    if (status === 404) return translate("errors.notFound");

    return translate("errors.unknown");
  }

  if (error instanceof Error && error.message) {
    return translate("errors.unknown");
  }

  return translate("errors.unknown");
}

export function getLoginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const knownKey = tKeyForMessage(getApiMessage(error));
    if (status === 401) return translate("errors.invalidCredentials");
    if (status === 429) {
      return translate(knownKey ?? "errors.tooManyRequests");
    }
    if (status === 400) {
      return translate(knownKey ?? "errors.unknown");
    }
  }
  return getErrorMessage(error);
}

export interface HandleErrorOptions {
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
  if (isSessionExpiryError(error)) return;
  if (
    options.silentOnSessionExpired &&
    store.getState().common.sessionExpired
  ) {
    return;
  }
  toast.error(getErrorMessage(error));
}
