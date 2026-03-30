import client from "./client";
import UserResponse from "@/interfaces/responses/User";

export default async () => {
  const { data } = await client.get<UserResponse>("/users/me");
  return data;
};
