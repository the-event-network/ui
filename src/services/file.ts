import axios from "axios";
import { Platform } from "react-native";
import { API_URL } from "@env";
import client from "./client";

interface IImageResponse {
  imageUrl: string;
}

function isProxyUploadFailure(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  if (!error.response) return true;

  const status = error.response.status;
  return status === 413 || status === 502 || status === 504;
}

export async function uploadImage(uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const formData = new FormData();
  formData.append("image", blob, "upload.jpg");

  // On web the browser must set the multipart boundary itself; on native we
  // keep the explicit header the API expects.
  const config =
    Platform.OS === "web"
      ? {}
      : { headers: { "Content-Type": "multipart/form-data" } };

  try {
    const { data } = await client.post<IImageResponse>(
      "/files",
      formData,
      config,
    );
    return data.imageUrl;
  } catch (error) {
    // Native already talks to API_URL directly, so a fallback would re-upload
    // the same bytes to the same endpoint. Only the web proxy gets ONE retry.
    if (Platform.OS !== "web" || !isProxyUploadFailure(error) || !API_URL) {
      throw error;
    }

    // Single fallback to the API origin when the same-origin proxy cannot
    // carry the multipart request. Never retried more than once.
    const { data } = await client.post<IImageResponse>(
      `${API_URL}/files`,
      formData,
      config,
    );
    return data.imageUrl;
  }
}
