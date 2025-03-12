import { api } from "./app/axios";
import Cookies from "js-cookie"

const cookieCompanyId = Cookies.get("companyId");
const lsCompanyId = localStorage.getItem("companyId");

export const getCategories = (companyId: number, typeofRooms?: number) => {
  console.log("Запрос на категории с параметрами:", { companyId, typeofRooms });

  return api.get(`/companies/${companyId}/categories/`, {
    params: typeofRooms !== undefined ? { typeof_rooms: typeofRooms } : {},
  });
};

export function getServices(categoryId: number, typeOfRoom?: number) {
  console.log("getServices ->", { categoryId, typeOfRoom });

  return api.get(`/companies/${cookieCompanyId ?? lsCompanyId}/company-services/`, {
    params: {
      category_id: categoryId,
      ...(typeOfRoom !== undefined ? { typeof_rooms: typeOfRoom } : {}), // Исправил название параметра
    },
  });
}