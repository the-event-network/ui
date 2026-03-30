import client from "./client";
import EventResponse from "@/interfaces/responses/Event";

export default async (id: string) => {
  const { data } = await client.get<EventResponse>(`/events/${id}`);
  return data;
};
