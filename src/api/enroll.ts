import client from "./client";

export default async (id: string) => {
  const { data } = await client.post("/events/enroll", { eventId: id });
  return data;
};
