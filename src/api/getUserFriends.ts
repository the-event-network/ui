import client from "./client";
import UserResponse from "@/interfaces/responses/User";
import Paginated from "@/interfaces/Paginated";

export default async () => {
  const { data } = await client.get<Paginated<UserResponse>>("/users/friends");
  return data;
};
