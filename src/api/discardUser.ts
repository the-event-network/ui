import client from "./client";

export default async (id: string) => {
  await client.delete(`/events/stop-participating/${id}`);
};
