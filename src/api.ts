import { api } from "./app/axios";

export function getCategories(companyId: number) {
    return api.get(`/companies/${companyId}/categories/`)
}

export function getServices(companyId:number, categoryId: number) {
   return api.get(`/companies/${companyId}/company-services/`, {
        params: { category_id: categoryId },
      })
}