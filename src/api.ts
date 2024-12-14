import { api } from "./app/axios";

export function getCategories(companyId: number) {
    return api.get(`/companies/${companyId}/categories/`)
}

export function getServices(categoryId: number) {
   return api.get(`/companies/${localStorage.getItem("companyId")}/company-services/`, {
        params: { category_id: categoryId },
      })
}