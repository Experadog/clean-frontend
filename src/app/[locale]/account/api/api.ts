import { api } from "@/app/axios";
import Cookies from 'js-cookie';

const token = localStorage.getItem("access");
const cookieToken = Cookies.get("access_token");

export function getUserApi() {
  return api
    .get(`/users/me/`, {
      headers: {
        Authorization: `Bearer ${token ?? cookieToken}`,
      },
    })
}

export function getCityes() {
  return api.get("/directories/cities/")
}

export function getAddresses() {
  return api.get("/users/addresses/", {
    headers: {
      Authorization: `Bearer ${token ?? cookieToken}`,
    },
  })
}

export function deleteAddress(id: number) {
  return api.delete(`/users/addresses/${id}/`, {
    headers: {
      Authorization: `Bearer ${token ?? cookieToken}`,
    },
  });
}

export function getAppeals() {
  return api.get("/reservation/", {
    headers: {
      Authorization: `Bearer ${token ?? cookieToken}`
    }
  })
}