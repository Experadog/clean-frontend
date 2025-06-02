import { api } from "@/app/axios";
import Cookies from "js-cookie";
import {
    AddressData,
    ContactType,
    ContactTypeData,
    ReservationServiceData,
    StateAdditionallyData,
    StateService,
} from "../types";

// Вспомогательная функция для получения reservationId из cookies
function getReservationIdOrThrow(): string {
    const id = Cookies.get("reservationId");
    if (!id) throw new Error("Нет reservationId в cookie");
    return id;
}

// API функции
export function getReservation() {
    const reservationId = getReservationIdOrThrow();
    return api.get(`/reservation/${reservationId}/`, {
        // headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
        headers: { Authorization: `Bearer ${Cookies.get("access_token")}` },
    });
}

export function changeStateServiceApi(data: StateService) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-service/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function createReservationServiceApi(data: ReservationServiceData) {
    const reservationId = getReservationIdOrThrow();
    return api.post(
        `/reservation/${reservationId}/reservation-services/`,
        data,
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function updateReservationServiceApi(
    reservationId: string,
    serviceId: number,
    data: Partial<ReservationServiceData>
) {
    return api.patch(
        `/reservation/${reservationId}/reservation-services/${serviceId}/`,
        data,
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function deleteReservationServiceApi(
    reservationId: string,
    serviceId: number
) {
    return api.delete(
        `/reservation/${reservationId}/reservation-services/${serviceId}/`,
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function getContactsApi() {
    return api.get("/users/contact-persons/", {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/", data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function deleteContactApi(id: number) {
    return api.delete(`/users/contact-persons/${id}/`, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function editContactApi(id: number, contactData: ContactType) {
    return api.patch(`/users/contact-persons/${id}/`, contactData, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function changeRoute() {
    const reservationId = getReservationIdOrThrow();
    return api.patch(
        `/reservation/${reservationId}/route-movement/`,
        { api: 1 },
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function editAddress(id: number, data: AddressData) {
    return api.patch(`/users/addresses/${id}/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function addAddressApi(data: { address: number | null }) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-address/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function addContactPersonApi(
    id: number,
    data: { contact_person: number | undefined }
) {
    return api.patch(`/reservation/${id}/state-contact/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function getAdditional() {
    return api.get("/directories/services-additional-details/", {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function addAdditionally(data: StateAdditionallyData) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(
        `/reservation/${reservationId}/state-additionally/`,
        data,
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function updateReservationStep(data: { state: string }) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-changes/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

// Получение контактов
export function getContactPersons(addressId: number) {
    return api.get(`/users/${addressId}/contact-persons/`, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

// Создание контакта
export function createContactPerson(addressId: number, data: ContactType) {
    return api.post(`/users/${addressId}/contact-persons/`, data, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

// Обновление контакта
export function updateContactPerson(
    addressId: number,
    contactId: number,
    data: Partial<ContactType>
) {
    return api.patch(
        `/users/${addressId}/contact-persons/${contactId}/`,
        data,
        {
            headers: {
                // Authorization: `Bearer ${localStorage.getItem("access")}`,
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

// Удаление контакта
export function deleteContactPerson(addressId: number, contactId: number) {
    return api.delete(`/users/${addressId}/contact-persons/${contactId}/`, {
        headers: {
            // Authorization: `Bearer ${localStorage.getItem("access")}`,
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}
