import { api } from "@/app/axios";
import Cookies from 'js-cookie';

export async function getServicesCompany(id: number) {
    return await api.get(`/companies/${id}/company-services/`)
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
    const token = Cookies.get("access_token");
    if (!token) {
        throw new Error("No access token found");
    }

    return await api.post("/reservation/", { company: company }, {
        headers: { Authorization: `Bearer ${token}` }
    });
}

export async function getCompanyIdApi(id: string) {
    return await api.get(`/companies/${id}/`)
}