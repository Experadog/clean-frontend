import { api } from "@/app/axios";

export function getUserApi() {
    return api
    .get(`/users/me/`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("access")}`,
      },
    })
}

export function getCityes() {
  return api.get("/directories/cities/")
}

export function getAddresses() {
  return api.get("/users/addresses/", {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("access")}`,
    },
  })
}

export function getAppeals() {
  return api.get("/reservation/", { headers: {
    Authorization: `Bearer ${sessionStorage.getItem("access")}`,
  },})
}