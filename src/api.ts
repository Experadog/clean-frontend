import Cookies from "js-cookie";
import { api } from "./app/axios";

export const getCategories = (companyId: number, typeofRooms?: number) => {
  console.log("Запрос на категории с параметрами:", { companyId, typeofRooms });

  return api.get(`/companies/${companyId}/categories/`, {
    params: typeofRooms !== undefined ? { typeof_rooms: typeofRooms } : {},
  });
};

export function getServices(categoryId: number) {
  console.log("getServices ->", { categoryId });

  return api.get(
    // `/companies/${localStorage.getItem("companyId")}/company-services/`,
    `/companies/${Cookies.get("companyId")}/company-services/`,
    {
      params: {
        category_id: categoryId,
      },
    });
}