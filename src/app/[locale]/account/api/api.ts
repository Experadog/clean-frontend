"use client";

import { api } from "@/app/axios";
import Cookies from "js-cookie";

const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access") : null;
  const cookieToken = Cookies.get("access_token");
  const validToken = token ?? cookieToken
  return { Authorization: `Bearer ${validToken}` };
};

export const getUserApi = () => api.get(`/users/me/`, { headers: getAuthHeaders() });

export const getCityes = () => api.get("/directories/cities/");

export const getAddresses = () => api.get("/users/addresses/", { headers: getAuthHeaders() });

export const deleteAddress = (id: number) => api.delete(`/users/addresses/${id}/`, { headers: getAuthHeaders() });

export const getAppeals = () => api.get("/reservation/", { headers: getAuthHeaders() });
