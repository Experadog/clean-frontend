import { api } from "@/app/axios";
import { AddressData, ContactTypeData, ReservationServiceData, StateAdditionallyData, StatePaymentType, StateService } from "../types";
import Cookies from "js-cookie";

const reservationId = localStorage.getItem("reservationId");
const cookieReservationId = Cookies.get("reservationId")
const token = localStorage.getItem("access");
const cookieToken = Cookies.get("access_token");

export function getReservation() {
    return api.get(`/reservation/${reservationId ?? cookieReservationId}/`, {
        headers: { Authorization: `Bearer ${token ?? cookieToken}` },
    });
}

export function changeStateServiceApi(data: StateService) {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/state-service/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}


export function createReservationServiceApi(data: ReservationServiceData) {
    return api.post(`/reservation/${reservationId ?? cookieReservationId}/reservation-services/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function updateReservationServiceApi(
    reservationId: string,
    serviceId: number,
    data: Partial<ReservationServiceData>
) {
    return api.patch(
        `/reservation/${reservationId ?? cookieReservationId}/reservation-services/${serviceId}/`,
        data,
        {
            headers: {
                Authorization: `Bearer ${token ?? cookieToken}`,
            },
        }
    );
}

export function deleteReservationServiceApi(
    reservationId: string,
    serviceId: number
) {
    return api.delete(
        `/reservation/${reservationId ?? cookieReservationId}/reservation-services/${serviceId}/`,
        {
            headers: {
                Authorization: `Bearer ${token ?? cookieToken}`,
            },
        }
    );
}

export function getContactsApi() {
    return api.get("/users/contact-persons/", {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/", data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function deleteContactApi(id: number) {
    return api.delete(`/users/contact-persons/${id}/`, {
        headers: {
            Authorization: `Bearer ${token ?? cookieToken}`,
        },
    });
}

export function changeRoute() {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/route-movement/`, { api: 1 }, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}


export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function addAddressApi(data: { address: number | null }) {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/state-address/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function addContactPersonApi(id: number, data: { contact_person: number | undefined }) {
    return api.patch(`/reservation/${id}/state-contact/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function addPaymentApi(data: StatePaymentType) {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/state-payment/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function getAdditional() {
    return api.get('/directories/services-additional-details/', {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function addAdditionally(data: StateAdditionallyData) {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/state-additionally/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

export function updateReservationStep(data: { state: string }) {
    return api.patch(`/reservation/${reservationId ?? cookieReservationId}/state-changes/`, data, {
        headers: {
            "Authorization": `Bearer ${token ?? cookieToken}`
        }
    })
}

