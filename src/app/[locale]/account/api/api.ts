"use client";
import { api } from "@/app/axios";
import { AddressFormData } from "../addresses/AddressModal";

export const getUserApi = () => api.get(`/users/me/`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export const getCityes = () => api.get("/directories/cities/");

export const getAddresses = () => api.get("/users/addresses/", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export function createAddress(data: AddressFormData) {
  return api.post(`/users/addresses/`, data, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("access")}`
    }
  });
}

export function editAddress(id: number, data: AddressFormData) {
  return api.patch(`/users/addresses/${id}/`, data, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("access")}`
    }
  });
}

export const getAddressId = (id: number) => api.get(`/users/addresses/${id}`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export const deleteAddress = (id: number) => api.delete(`/users/addresses/${id}/`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export const getAppeals = () => api.get("/reservation/", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export const getFavorites = () => api.get("/favorites/", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export const deleteFavorites = (id: number) => api.delete(`/favorites/${id}/`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access")}`
  }
});

export function createFavorites(company: number) {
  return api.post(`/favorites/`, { company }, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("access")}`
    }
  });
}