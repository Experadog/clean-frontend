import { api } from "@/app/axios";
import Cookies from 'js-cookie';

export function getUserApi() {
  return api
    .get(`/users/me/`, {
      headers: {
        Authorization: `Bearer ${Cookies.get("access_token")}`,
      },
    })
}

export function getCityes() {
  return api.get("/directories/cities/")
}

export function getAddresses() {
  return api.get("/users/addresses/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access")}`,
    },
  })
}

export function deleteAddress(id: number) {
  return api.delete(`/users/addresses/${id}/`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access")}`,
    },
  });
}

export function getAppeals() {
  return api.get("/reservation/", {
    headers: {
      Authorization: `Bearer ${Cookies.get("access_token")}`
    }
  })
}