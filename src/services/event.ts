import Paginated from "@/interfaces/Paginated";
import EventForm, { EventPayload } from "@/interfaces/forms/Event";
import EventQuery from "@/interfaces/queries/Event";
import EventResponse from "@/interfaces/responses/Event";
import client from "./client";

export function toEventPayload(
  values: Partial<EventForm>,
): Partial<EventPayload> {
  const { latitude, longitude, ...rest } = values;
  const lat =
    latitude !== undefined && latitude !== "" ? Number(latitude) : NaN;
  const lng =
    longitude !== undefined && longitude !== "" ? Number(longitude) : NaN;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  return {
    ...rest,
    ...(hasCoords ? { latitude: lat, longitude: lng } : {}),
  };
}

export async function getEvents(
  query: EventQuery = {},
): Promise<Paginated<EventResponse>> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.searchTerm) params.set("searchTerm", query.searchTerm);
  const queryString = params.toString();
  const { data } = await client.get<Paginated<EventResponse>>(
    queryString ? `/events?${queryString}` : "/events",
  );
  return data;
}

export async function searchEvents(
  query: EventQuery,
): Promise<Paginated<EventResponse>> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.searchTerm) params.set("searchTerm", query.searchTerm);
  const { data } = await client.get<Paginated<EventResponse>>(
    `/events/search?${params.toString()}`,
  );
  return data;
}

export async function getEvent(id: string): Promise<EventResponse> {
  const { data } = await client.get<EventResponse>(
    `/events/${encodeURIComponent(id)}`,
  );
  return data;
}

export async function createEvent(
  eventData: EventForm,
): Promise<EventResponse> {
  const { data } = await client.post<EventResponse>(
    "/events",
    toEventPayload(eventData),
  );
  return data;
}

export async function editEvent(
  id: string,
  eventData: Partial<EventForm>,
): Promise<void> {
  await client.put(
    `/events/${encodeURIComponent(id)}`,
    toEventPayload(eventData),
  );
}

export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${encodeURIComponent(id)}`);
}

export async function enroll(id: string): Promise<unknown> {
  const { data } = await client.post("/events/enroll", { eventId: id });
  return data;
}

export async function discardUser(id: string): Promise<void> {
  await client.delete(`/events/stop-participating/${encodeURIComponent(id)}`);
}

export async function getEditableEvents(id: string): Promise<boolean> {
  const { data } = await client.get<boolean>(
    `/events/${encodeURIComponent(id)}/can-update`,
  );
  return data;
}

export async function getCreatedEvents(): Promise<Paginated<EventResponse>> {
  const { data } =
    await client.get<Paginated<EventResponse>>("/events/created");
  return data;
}

export async function getRecommendedEvents(): Promise<
  Paginated<EventResponse>
> {
  const { data } = await client.get<Paginated<EventResponse>>(
    "/events/recommended",
  );
  return data;
}

export async function getUserEvents(): Promise<Paginated<EventResponse>> {
  const { data } =
    await client.get<Paginated<EventResponse>>("/events/my-events");
  return data;
}

export async function getOrganizer(id: string): Promise<{ rating: number }> {
  const { data } = await client.get<{ rating: number }>(
    `/events/${encodeURIComponent(id)}/organizer`,
  );
  return data;
}

export async function getOrganizerRating(
  eventId: string,
): Promise<{ rating: number }> {
  const { data } = await client.get<{ rating: number }>(
    `/events/${encodeURIComponent(eventId)}/organizer-rating`,
  );
  return data;
}

export async function getRating(id: string): Promise<{ rating: number }> {
  const { data } = await client.get<{ rating: number }>(
    `/events/${encodeURIComponent(id)}/rating`,
  );
  return data;
}

export async function rateEvent(
  rating: number,
  eventId: string,
): Promise<unknown> {
  const { data } = await client.post(
    `/events/${encodeURIComponent(eventId)}/rate`,
    { rating },
  );
  return data;
}
