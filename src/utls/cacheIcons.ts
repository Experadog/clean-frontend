import { CategoryItemType } from "@/app/types";
import Cookies from "js-cookie";

const CACHE_EXPIRATION_TIME = 24 * 60 * 60 * 1000; // 24 часа

export async function cacheIcons(categories: CategoryItemType[]): Promise<CategoryItemType[]> {
  if (typeof window === "undefined") {
    // Если это сервер, возвращаем оригинальные категории без изменений
    return categories;
  }

  return await Promise.all(
    categories.map(async (category) => {
      const cacheKey = `icon_${category.id}`;
      // const cachedData = localStorage.getItem(cacheKey);
      const cachedData = Cookies.get(cacheKey);
      // const cacheTimestamp = localStorage.getItem(`${cacheKey}_timestamp`);
      const cacheTimestamp = Cookies.get(`${cacheKey}_timestamp`);

      if (cachedData && cacheTimestamp) {
        const isCacheValid = Date.now() - parseInt(cacheTimestamp) < CACHE_EXPIRATION_TIME;
        if (isCacheValid) {
          return { ...category, icon: cachedData };
        }
      }

      try {
        const response = await fetch(category.icon);
        const blob = await response.blob();
        const reader = new FileReader();

        const iconUrl = await new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        // localStorage.setItem(cacheKey, iconUrl);
        Cookies.set(cacheKey, iconUrl);
        // localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());
        Cookies.set(`${cacheKey}_timestamp`, Date.now().toString());

        return { ...category, icon: iconUrl };
      } catch (error) {
        console.error(`Ошибка загрузки иконки для категории ${category.id}:`, error);
        return category;
      }
    })
  );
}