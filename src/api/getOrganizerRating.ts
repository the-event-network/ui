import client from "./client";

export default async (eventId: string) => {
  const { data } = await client.get<{ rating: number }>(
    `/events/${eventId}/organizer-rating`,
  );
  return data;
};
