import client from "./client";

export default async (text: string, eventId: string) => {
  const { data } = await client.post(`/comments/${eventId}`, { text });
  return data;
};
