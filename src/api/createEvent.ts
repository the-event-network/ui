import client from "./client";
import EventForm from "@/interfaces/forms/Event";

export default async (eventData: EventForm) => {
  const { data } = await client.post("/events", eventData);
  return data;
};
