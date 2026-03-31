import Paginated from "@/interfaces/Paginated";
import EventForm from "@/interfaces/forms/Event";
import EventQuery from "@/interfaces/queries/Event";
import EventResponse from "@/interfaces/responses/Event";
import client from "./client";

export async function getAllEvents() {
  const { data } = await client.get<Paginated<EventResponse>>("/events");
  return data;
}

export async function getEvents(query: EventQuery = {}) {
  const params = new URLSearchParams({ ...query });
  const { data } = await client.get<Paginated<EventResponse>>(`/events?${params.toString()}`);
  return data;
}

export async function getEvent(id: string) {
  const { data } = await client.get<EventResponse>(`/events/${id}`);
  return data;
}

export async function createEvent(eventData: EventForm) {
  const { data } = await client.post("/events", eventData);
  return data;
}

export async function editEvent(id: string, eventData: Partial<EventForm>) {
  await client.put(`/events/${id}`, eventData);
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

export async function getEventsByCategory(query: string) {
  const { data } = await client.get<Paginated<EventResponse>>(`/events/search/category?query=${query}`);
  return data;
}

export async function getEventsByUser(query: string) {
  const { data } = await client.get<Paginated<EventResponse>>(`/events/search/user?query=${query}`);
  return data;
}

export async function getCreatedEvents() {
  const { data } = await client.get<Paginated<EventResponse>>("/events/created");
  return data;
}

export async function getRecommendedEvents() {
  const { data } = await client.get<Paginated<EventResponse>>("/events/recommended");
  return data;
}

export async function getUserEvents() {
  const { data } = await client.get<Paginated<EventResponse>>("/events/my-events");
  return data;
}

export async function getOrganizer(id: string) {
  const { data } = await client.get<{ rating: number }>(`/events/${id}/organizer`);
  return data;
}

export async function getOrganizerRating(eventId: string) {
  const { data } = await client.get<{ rating: number }>(`/events/${eventId}/organizer-rating`);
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
