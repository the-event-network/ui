import client from "./client";

export default async (preferences: string[]) => {
  const { status } = await client.post("/users/preferences/", preferences);
  return status;
};
