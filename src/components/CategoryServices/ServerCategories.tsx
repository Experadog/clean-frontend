// SERVER COMPONENT
import { cacheIcons } from "@/utls/cacheIcons";
import CategoryServices, { CategoryItemType } from "./CategoryServices";

export const revalidate = 300; // 5 минут

async function getCategories(): Promise<CategoryItemType[]> {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/directories/categories/`;
  const res = await fetch(url, {
    next: { revalidate },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const json = await res.json();
  const list = Array.isArray(json?.results) ? json.results : [];
  // cacheIcons — лучше вызывать на сервере
  return (await cacheIcons(list)) as CategoryItemType[];
}

export default async function ServerCategories() {
  const categories = await getCategories();
  return <CategoryServices categories={categories} />;
}