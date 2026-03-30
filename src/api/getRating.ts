import client from "./client";

interface RatingResponse {
  rating: number;
}

export default async (id: string) => {
  const { data } = await client.get<RatingResponse>(`/events/${id}/rating`);
  return data;
};
