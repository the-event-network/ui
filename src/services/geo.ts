import { EventMeta } from "@/interfaces/Paginated";
import client from "./client";

export async function getGeo(): Promise<EventMeta> {
  const { data } = await client.get<EventMeta>("/geo");
  return data;
}
