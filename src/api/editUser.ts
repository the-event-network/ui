import client from "./client";
import UserForm from "@/interfaces/forms/User";

export default async (data: Partial<UserForm>) => {
  await client.put("/users/", data);
};
