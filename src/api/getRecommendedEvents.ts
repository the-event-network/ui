import client from "./client";
import EventResponse from "@/interfaces/responses/Event";
import Paginated from "@/interfaces/Paginated";

export default async () => {
  const { data } = await client.get<Paginated<EventResponse>>(
    "/events/recommended",
  );
  return data;
};
