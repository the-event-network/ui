import client from "./client";

export default async (friendId: string) => {
  const { data } = await client.post("/users/add-friend", { friendId });
  return data;
};
