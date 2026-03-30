import client from "./client";

export default async (rating: number, eventId: string) => {
  const { data } = await client.post(`/events/${eventId}/rate`, { rating });
  return data;
};
