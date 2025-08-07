import Cookies from "js-cookie";
import { api } from "./app/axios";

export const getCategories = (companyId: number, typeofRooms?: number) => {

  return api.get(`/companies/${companyId}/categories/`, {
    params: typeofRooms !== undefined ? { typeof_rooms: typeofRooms } : {},
  });
};

export function getServices(categoryId: number, typeOfRoom?: number) {

  return api.get(
    // `/companies/${localStorage.getItem("companyId")}/company-services/`,
    `/companies/${Cookies.get("companyId")}/company-services/`,
    {
      params: {
        category_id: categoryId,
        ...(typeOfRoom !== undefined ? { typeof_rooms: typeOfRoom } : {}),
      },
    });
}

export function getPrivacyPolicy() {
  return api.get(`/pages/privacy-policy/`)
}

export function getPersonalDataConsent() {
  return api.get(`/pages/soglasie/`)
}

