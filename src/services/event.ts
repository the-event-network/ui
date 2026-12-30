import Paginated from "@/interfaces/Paginated";
import EventForm, { EventPayload } from "@/interfaces/forms/Event";
import EventQuery from "@/interfaces/queries/Event";
import EventResponse from "@/interfaces/responses/Event";
import client from "./client";

export function toEventPayload(values: EventForm): EventPayload {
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

export async function getEvent(id: string) {
  const { data } = await client.get<EventResponse>(`/events/${id}`);
  return data;
}

export async function createEvent(eventData: EventForm) {
  const { data } = await client.post("/events", toEventPayload(eventData));
  return data;
}

export async function editEvent(id: string, eventData: Partial<EventForm>) {
  await client.put(`/events/${id}`, toEventPayload(eventData as EventForm));
}

export async function deleteEvent(id: string) {
  await client.delete(`/events/${id}`);
}

export async function enroll(id: string) {
  const { data } = await client.post("/events/enroll", { eventId: id });
  return data;
}

export async function discardUser(id: string) {
  await client.delete(`/events/stop-participating/${id}`);
}

export async function getEditableEvents(id: string) {
  const { data } = await client.get<boolean>(`/events/${id}/can-update`);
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

export async function getOrganizer(id: string) {
  const { data } = await client.get<{ rating: number }>(
    `/events/${id}/organizer`,
  );
  return data;
}

export async function getOrganizerRating(eventId: string) {
  const { data } = await client.get<{ rating: number }>(
    `/events/${eventId}/organizer-rating`,
  );
  return data;
}

export async function getRating(id: string) {
  const { data } = await client.get<{ rating: number }>(`/events/${id}/rating`);
  return data;
}

export async function rateEvent(rating: number, eventId: string) {
  const { data } = await client.post(`/events/${eventId}/rate`, { rating });
  return data;
}
