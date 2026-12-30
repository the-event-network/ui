export default interface EventForm {
  title: string;
  description: string;
  location: string;
  country: string;
  latitude?: string;
  longitude?: string;
  start_date: string;
  end_date: string;
  category: string;
  min_age: string;
  max_age: string;
  min_to_pay: string;
  total_to_pay: string;
  link_to_pay: string;
  img: string;
  private: boolean;
}

export interface EventPayload extends Omit<
  EventForm,
  "latitude" | "longitude"
> {
  latitude?: number;
  longitude?: number;
}
