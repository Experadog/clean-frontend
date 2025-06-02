import { api } from "@/app/axios";
import Cookies from 'js-cookie';

export async function getServicesCompany(id: number, categoryId: number) {
    return await api.get(`/companies/${id}/company-services/`, {
        params: {
            category_id: categoryId,
        },
    });
}

export async function getCategoriesCompany(id: number) {
    return await api.get(`/companies/${id}/categories/`)
}

export async function getGalleryCompany(id: number) {
    return await api.get(`/companies/${id}/galleries/`)
}

export async function getWorkTimesCompany(id: number) {
    return await api.get(`/companies/${id}/working-hours/`)
}

export async function getEmployersCompany(id: number) {
    return await api.get(`/companies/${id}/employees/`)
}

export async function getFaqsCompany(id: number) {
    return await api.get(`/companies/${id}/faqs/`)
}

export async function createReservationApi(company: number) {
    return await api.post('/reservation/', { company }, {
        // headers: { "Authorization": `Bearer ${localStorage.getItem("access")}` }
        headers: { "Authorization": `Bearer ${Cookies.get("access_token")}` }
    })
}

export async function getCompanyIdApi(id: string) {
    return await api.get(`/companies/${id}/`)
}