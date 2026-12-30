export interface EventMeta {
  country: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  source: "profile" | "ip" | "none";
}

export default interface Paginated<T> {
  data: T[];
  total: number;
  meta?: EventMeta;
}
