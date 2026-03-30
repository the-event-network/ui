import client from "./client";
import Paginated from "@/interfaces/Paginated";
import CategoryResponse from "@/interfaces/responses/Category";

export default async () => {
  const { data } =
    await client.get<Paginated<CategoryResponse>>("/categories/");
  return data;
};
