import { api } from "@/app/axios";
import {
    AddressData,
    ContactTypeData,
    ReservationServiceData,
    StateAdditionallyData,
    StatePaymentType,
    StateService,
} from "../types";
import { Contact } from "../contact/page";
import Cookies from "js-cookie";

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
        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
    });
}

export function changeStateServiceApi(data: StateService) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-service/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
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
                Authorization: `Bearer ${localStorage.getItem("access")}`,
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
                Authorization: `Bearer ${localStorage.getItem("access")}`,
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
                Authorization: `Bearer ${localStorage.getItem("access")}`,
            },
        }
    );
}

export function getContactsApi() {
    return api.get("/users/contact-persons/", {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/", data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function deleteContactApi(id: number) {
    return api.delete(`/users/contact-persons/${id}/`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function editContactApi(id: number, contactData: Contact) {
    return api.patch(`/users/contact-persons/${id}/`, contactData, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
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
                Authorization: `Bearer ${localStorage.getItem("access")}`,
            },
        }
    );
}

export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function editAddress(id: number, data: AddressData) {
    return api.patch(`/users/addresses/${id}/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function addAddressApi(data: { address: number | null }) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-address/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function addContactPersonApi(
    id: number,
    data: { contact_person: number | undefined }
) {
    return api.patch(`/reservation/${id}/state-contact/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function addPaymentApi(data: StatePaymentType) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-payment/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}

export function getAdditional() {
    return api.get("/directories/services-additional-details/", {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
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
                Authorization: `Bearer ${localStorage.getItem("access")}`,
            },
        }
    );
}

export function updateReservationStep(data: { state: string }) {
    const reservationId = getReservationIdOrThrow();
    return api.patch(`/reservation/${reservationId}/state-changes/`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
    });
}
