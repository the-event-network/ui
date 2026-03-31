import client from "./client";

interface IImageResponse {
  imageUrl: string;
}

export async function uploadImage(uri: string) {
  const response = await fetch(uri);
  const blob = await response.blob();

  const formData = new FormData();
  formData.append("image", blob, "upload.jpg");

  const { data } = await client.post<IImageResponse>("/files", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.imageUrl;
}
