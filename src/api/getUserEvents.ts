import client from "./client";
import Paginated from "@/interfaces/Paginated";
import EventResponse from "@/interfaces/responses/Event";

export default async () => {
  const { data } =
    await client.get<Paginated<EventResponse>>("/events/my-events");
  return data;
};
