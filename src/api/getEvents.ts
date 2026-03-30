import client from "./client";
import EventResponse from "@/interfaces/responses/Event";
import EventQuery from "@/interfaces/queries/Event";
import Paginated from "@/interfaces/Paginated";

export default async (query: EventQuery = {}) => {
  const params = new URLSearchParams({ ...query });
  const queryString = params.toString();
  const { data } = await client.get<Paginated<EventResponse>>(
    `/events?${queryString}`,
  );
  return data;
};
