import client from "./client";

export async function addComment(text: string, eventId: string) {
  const { data } = await client.post(`/comments/${eventId}`, { text });
  return data;
}
