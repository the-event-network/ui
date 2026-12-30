import EventResponse from "@/interfaces/responses/Event";
import { PublicProfile } from "@/interfaces/responses/User";

export function getCreatorId(
  createdBy: EventResponse["createdBy"] | undefined,
): string {
  if (!createdBy) return "";
  return typeof createdBy === "string" ? createdBy : createdBy._id;
}

export function getCreator(
  createdBy: EventResponse["createdBy"] | undefined,
): PublicProfile | null {
  if (!createdBy || typeof createdBy === "string") return null;
  return createdBy;
}
