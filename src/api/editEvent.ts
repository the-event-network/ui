import client from "./client";
import EventForm from "@/interfaces/forms/Event";

export default async (id: string, data: Partial<EventForm>) => {
  await client.put(`/events/${id}`, data);
};
