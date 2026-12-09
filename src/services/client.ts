import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { Platform } from "react-native";
import * as Device from "expo-device";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "@env";
import { expireSession } from "@/utils/session";

declare module "axios" {
  export interface AxiosRequestConfig {
    __retried?: boolean;
    __sessionProbe?: boolean;
  }
  export interface InternalAxiosRequestConfig {
    __retried?: boolean;
    __sessionProbe?: boolean;
  }
}

interface SessionExpiryError {
  __sessionExpired?: boolean;
}

const TIMEOUT_MS = 15000;
const SESSION_PROBE_TIMEOUT_MS = 5000;

/**
 * Web builds run behind the Netlify `/api/*` proxy so every call is same-origin.
 * Dev web and native still need the absolute API URL. `__DEV__` is used instead
 * of `NODE_ENV` because `NODE_ENV` is inlined from `.env` at build time.
 */
function resolveBaseURL(): string {
  if (Platform.OS === "web") {
    if (__DEV__) {
      return (API_URL || "").replace(/\/\/[^:/]+/, "//localhost");
    }
    return "/api";
  }

  if (__DEV__ && Platform.OS === "android" && !Device.isDevice) {
    return (API_URL || "").replace(/\/\/[^:/]+/, "//10.0.2.2");
  }

  return API_URL;
}

function hasAuthorization(config?: InternalAxiosRequestConfig): boolean {
  if (!config?.headers) return false;
  const headers = config.headers as unknown as Record<string, unknown>;
  return Boolean(headers.Authorization || headers.authorization);
}

function isTimeout(error: AxiosError): boolean {
  return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
}

function isAborted(
  error: AxiosError,
  config?: InternalAxiosRequestConfig,
): boolean {
  if (config?.signal?.aborted) return true;
  return error.code === "ERR_CANCELED" || axios.isCancel(error);
}

function resolveLogUrl(config?: InternalAxiosRequestConfig): string {
  if (!config) return "unknown";
  const rawUrl = (config.url ?? "").split("?")[0];
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `${config.baseURL ?? ""}${rawUrl}`;
}

function logFailure(
  error: AxiosError,
  config: InternalAxiosRequestConfig | undefined,
  attempt: number,
): void {
  const method = (config?.method ?? "get").toUpperCase();
  const url = resolveLogUrl(config);
  const status = error.response?.status;
  const reason = status
    ? String(status)
    : isTimeout(error)
      ? "timeout"
      : "network";
  // Never include headers, bodies, query values or the token itself.
  console.error(`[api] ${method} ${url} ${reason} (attempt ${attempt})`);
}

function isRetryable(
  error: AxiosError,
  config?: InternalAxiosRequestConfig,
): boolean {
  if (!config || config.__retried || config.__sessionProbe) return false;

  const method = (config.method ?? "").toLowerCase();
  if (method !== "get" && method !== "head") return false;
  if (isAborted(error, config)) return false;

  return isTimeout(error) || !error.response || error.response.status >= 500;
}

async function probeSession(): Promise<boolean> {
  try {
    await client.get("/users/me", {
      timeout: SESSION_PROBE_TIMEOUT_MS,
      __sessionProbe: true,
    });
    return false;
  } catch (error) {
    const probeError = error as AxiosError;
    const status = probeError.response?.status;
    if (status === 401 || (typeof status === "number" && status >= 500)) {
      await expireSession();
      return true;
    }
    return false;
  }
}

function isAuthEndpoint(config?: InternalAxiosRequestConfig): boolean {
  const rawUrl = (config?.url ?? "").split("?")[0];
  return /\/auth\/(login|signup)\b/.test(rawUrl);
}

async function handleSessionFailure(
  response: AxiosResponse,
  config?: InternalAxiosRequestConfig,
): Promise<boolean> {
  if (!config || config.__sessionProbe) return false;
  // A failed credential check on login/signup is not a dead session: never
  // wipe a live session (the request interceptor may have attached its token).
  if (isAuthEndpoint(config)) return false;
  if (!hasAuthorization(config)) return false;

  const status = response.status;

  if (status === 401) {
    await expireSession();
    return true;
  }

  if (status >= 500) {
    return probeSession();
  }

  return false;
}

const client = axios.create({
  baseURL: resolveBaseURL(),
  timeout: TIMEOUT_MS,
});

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config;
    const attempt = config?.__retried ? 2 : 1;

    logFailure(error, config, attempt);

    if (isRetryable(error, config)) {
      if (config) config.__retried = true;
      return client.request(config!);
    }

    let sessionExpired = false;
    if (error.response) {
      sessionExpired = await handleSessionFailure(error.response, config);
    }
    if (sessionExpired) {
      // Mark only this error so handleError can suppress the duplicate toast
      // without hiding unrelated errors while the banner is visible.
      (error as AxiosError & SessionExpiryError).__sessionExpired = true;
    }

    return Promise.reject(error);
  },
);

export default client;
