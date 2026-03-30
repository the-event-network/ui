import client from "./client";
import EventForm from "@/interfaces/forms/Event";

export default async (invited: string[], event: EventForm, method: string) => {
  await client.post("/users/invite", { users: invited, event, method });
};
