"use client";
import { api } from "@/app/axios";
import Cookies from "js-cookie";

export const getUserApi = () => api.get(`/users/me/`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access") ?? Cookies.get("access_token")}`
  }
});

export const getCityes = () => api.get("/directories/cities/");

export const getAddresses = () => api.get("/users/addresses/", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access") ?? Cookies.get("access_token")}`
  }
});

export const deleteAddress = (id: number) => api.delete(`/users/addresses/${id}/`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access") ?? Cookies.get("access_token")}`
  }
});

export const getAppeals = () => api.get("/reservation/", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("access") ?? Cookies.get("access_token")}`
  }
});
