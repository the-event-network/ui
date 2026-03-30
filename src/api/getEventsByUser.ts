import client from "./client";
import EventResponse from "@/interfaces/responses/Event";
import Paginated from "@/interfaces/Paginated";

export default async (query: string) => {
  const { data } = await client.get<Paginated<EventResponse>>(
    `/events/search/user?query=${query}`,
  );
  return data;
};
