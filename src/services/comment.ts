import CommentResponse from "@/interfaces/responses/Comment";
import client from "./client";

export async function addComment(
  text: string,
  eventId: string,
): Promise<CommentResponse> {
  const { data } = await client.post<CommentResponse>(
    `/comments/${encodeURIComponent(eventId)}`,
    { text },
  );
  return data;
}
