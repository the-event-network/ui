import Paginated from "@/interfaces/Paginated";
import CategoryResponse from "@/interfaces/responses/Category";
import client from "./client";

export async function getCategories(): Promise<Paginated<CategoryResponse>> {
  const { data } =
    await client.get<Paginated<CategoryResponse>>("/categories/");
  return data;
}
