import client from "./client";
import Paginated from "@/interfaces/Paginated";
import UserResponse from "@/interfaces/responses/User";

export default async () => {
  const { data } = await client.get<Paginated<UserResponse>>("/users");
  return data;
};
