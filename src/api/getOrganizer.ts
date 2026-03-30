import client from "./client";

export default async (id: string) => {
  const { data } = await client.get<{ rating: number }>(
    `/events/${id}/organizer`,
  );
  return data;
};
