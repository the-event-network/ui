import client from "./client";

export default async (userId: string, friendId: string) => {
  const { data } = await client.put(`/users/remove-friend/${friendId}`, {
    userId,
  });
  return data;
};
