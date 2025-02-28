import { api } from "@/app/axios";

export function getUserApi() {
    return api
    .get(`/users/me/`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access")}`,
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
      Authorization: `Bearer ${localStorage.getItem("access")}`,
    },
  })
}