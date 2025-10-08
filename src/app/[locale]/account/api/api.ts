"use client";
import { api } from "@/app/axios";
import { ApiResponse } from "@/app/types";
import Cookies from "js-cookie";
import { FavoriteType } from "../../[slug]/types";
import { ServicesAdditionalDetails } from "../appeal/types";
import { AddressFormData } from "../types";

export const getUserApi = () => api.get(`/users/me/`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getCityes = () => api.get("/directories/cities/");

export const getAddresses = () => api.get("/users/addresses/", {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export function createAddress(data: AddressFormData) {
  return api.post(`/users/addresses/`, data, {
    headers: {
      // "Authorization": `Bearer ${localStorage.getItem("access")}`
      "Authorization": `Bearer ${Cookies.get("access_token")}`
    }
  });
}

export function editAddress(id: number, data: AddressFormData) {
  return api.patch(`/users/addresses/${id}/`, data, {
    headers: {
      // "Authorization": `Bearer ${localStorage.getItem("access")}`
      "Authorization": `Bearer ${Cookies.get("access_token")}`
    }
  });
}

export const getAddressId = (id: number) => api.get(`/users/addresses/${id}`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const deleteAddress = (id: number) => api.delete(`/users/addresses/${id}/`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getAppeals = () => api.get("/reservation/", {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getOrders = () => api.get("/orders/", {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
})

export const getAppealsById = (id: number) => api.get(`/reservation/${id}/`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getOrderById = (id: number) => api.get(`/orders/${id}/`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getFavorites = () => api.get("/favorites/", {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export async function fetchFavorites(): Promise<FavoriteType[]> {
  const token = Cookies.get("access_token"); // ← единое имя токена!
  if (!token) return [];
  const res = await api.get("/favorites/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return Array.isArray(res.data?.results) ? res.data.results : [];
}

export function createFavorites(company: number) {
  return api.post(`/favorites/`, { company }, {
    headers: {
      // "Authorization": `Bearer ${localStorage.getItem("access")}`
      "Authorization": `Bearer ${Cookies.get("access_token")}`
    }
  });
}

export const deleteFavorites = (id: number) => api.delete(`/favorites/${id}/`, {
  headers: {
    // Authorization: `Bearer ${localStorage.getItem("access")}`
    Authorization: `Bearer ${Cookies.get("access_token")}`
  }
});

export const getOrderTypes = () => {
  return api
    .get<ApiResponse<{ id: number; name: string }>>(
      "/directories/order-types/"
    )
    .then((res) => res.data);
};

export const getTypesOfAppeals = () => {
  return api
    .get<ApiResponse<{ id: number; name: string; by_default: boolean }>>(
      "/directories/types-of-appeals/"
    )
    .then((res) => res.data);
};

export const getTypesOfRooms = () => {
  return api
    .get<ApiResponse<{ id: number; name_ky: string; name_en: string; name_ru: string; }>>(
      "/directories/typs-of-rooms/"
    )
    .then((res) => res.data);
};

export const getCategoriesForAppeal = () => {
  return api
    .get<ApiResponse<{ id: number; name_ky: string; name_en: string; name_ru: string; }>>(
      "/directories/categories-all/"
    )
    .then((res) => res.data);
};

export const getServicesAdditionalDetails = () => {
  return api
    .get<ApiResponse<ServicesAdditionalDetails>>("/directories/services-additional-details/")
    .then(res => res.data);
};

