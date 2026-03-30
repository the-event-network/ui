import client from "./client";
import UserForm from "@/interfaces/forms/User";

export default async (user: UserForm) => {
  const { data } = await client.post("/users/signup", user);
  return data;
};
