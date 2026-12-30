import EventResponse from "@/interfaces/responses/Event";
import EventForm from "@/interfaces/forms/Event";

export default function fromResponseToForm(event: EventResponse): EventForm {
  return {
    title: event.title ?? "",
    description: event.description ?? "",
    location: event.location ?? "",
    country: event.country ?? "",
    start_date: `${event.start_date ?? ""}`,
    end_date: `${event.end_date ?? ""}`,
    img: event.img ?? "",
    min_age: `${event.min_age ?? ""}`,
    max_age: `${event.max_age ?? ""}`,
    min_to_pay: `${event.min_to_pay ?? ""}`,
    total_to_pay: `${event.total_to_pay ?? ""}`,
    category: event.category?.name ?? "",
    link_to_pay: event.link_to_pay ?? "",
    private: event.private ?? false,
  };
}
