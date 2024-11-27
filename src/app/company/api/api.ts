import { api } from "@/app/axios";

export async function getServicesCompany(id: number) {
    return await api.get(`/companies/${id}/company-services/`)
}

export async function getGalleryCompany(id:number) {
    return await api.get(`/companies/${id}/galleries/`)
}

export async function getWorkTimesCompany(id:number) {
    return await api.get(`/companies/${id}/working-hours/`)
}

export async function getEmployersCompany(id:number) {
    return await api.get(`/companies/${id}/employees/`)
}

export async function getFaqsCompany(id:number) {
    return await  api.get(`/companies/${id}/faqs/`)
}