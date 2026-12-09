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

export default function handleError(error: unknown): void {
  // The session-expired path already shows its own banner/message.
  if (store.getState().common.sessionExpired) return;
  toast.error(getErrorMessage(error));
}
