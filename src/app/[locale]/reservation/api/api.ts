import { api } from "@/app/axios";
import {
    AddressData,
    ContactTypeData,
    ReservationServiceData,
    StateAdditionallyData,
    StatePaymentType,
    StateService
} from "../types";
import Cookies from "js-cookie";

// Функции для получения данных из localStorage или Cookies
const getReservationId = () => {
    const lsReservation = localStorage.getItem("reservationId")
    const cookieReservation = Cookies.get("reservationId")
    const validId = lsReservation ?? cookieReservation ?? null
    return validId
};
const getToken = () => {
    const lsToken = localStorage.getItem("access")
    const cookieToken = Cookies.get("access_token")
    const validToken = lsToken ?? cookieToken ?? null
    return validToken
};

// Функция для заголовков запроса
const getHeaders = () => ({
    headers: { Authorization: `Bearer ${getToken()}` }
});

// Универсальная функция API-запросов с типами
const apiRequest = {
    get: <T>(url: string) => api.get<T>(url, getHeaders()),
    post: <T, D>(url: string, data: D) => api.post<T>(url, data, getHeaders()),
    patch: <T, D>(url: string, data: D) => api.patch<T>(url, data, getHeaders()),
    delete: <T>(url: string) => api.delete<T>(url, getHeaders())
};

// API функции
export const getReservation = () => apiRequest.get(`/reservation/${getReservationId()}/`);

export const changeStateServiceApi = (data: StateService) =>
    apiRequest.patch(`/reservation/${getReservationId()}/state-service/`, data);

export const createReservationServiceApi = (data: ReservationServiceData) =>
    apiRequest.post(`/reservation/${getReservationId()}/reservation-services/`, data);

export const updateReservationServiceApi = (reservationId: string, serviceId: number, data: Partial<ReservationServiceData>) =>
    apiRequest.patch(`/reservation/${reservationId}/reservation-services/${serviceId}/`, data);

export const deleteReservationServiceApi = (reservationId: string, serviceId: number) =>
    apiRequest.delete(`/reservation/${reservationId}/reservation-services/${serviceId}/`);

export const getContactsApi = () => apiRequest.get("/users/contact-persons/");

export const createContactsApi = (data: ContactTypeData) => apiRequest.post("/users/contact-persons/", data);

export const deleteContactApi = (id: number) => apiRequest.delete(`/users/contact-persons/${id}/`);

export const changeRoute = () => apiRequest.patch(`/reservation/${getReservationId()}/route-movement/`, { api: 1 });

export const createAddress = (data: AddressData) => apiRequest.post(`/users/addresses/`, data);

export const addAddressApi = (data: { address: number | null }) =>
    apiRequest.patch(`/reservation/${getReservationId()}/state-address/`, data);

export const addContactPersonApi = (id: number, data: { contact_person: number | undefined }) =>
    apiRequest.patch(`/reservation/${id}/state-contact/`, data);

export const addPaymentApi = (data: StatePaymentType) =>
    apiRequest.patch(`/reservation/${getReservationId()}/state-payment/`, data);

export const getAdditional = () => apiRequest.get('/directories/services-additional-details/');

export const addAdditionally = (data: StateAdditionallyData) =>
    apiRequest.patch(`/reservation/${getReservationId()}/state-additionally/`, data);

export const updateReservationStep = (data: { state: string }) =>
    apiRequest.patch(`/reservation/${getReservationId()}/state-changes/`, data);
