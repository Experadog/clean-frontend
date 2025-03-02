import { api } from "@/app/axios";
import { AddressData, ContactTypeData, ReservationServiceData, StateAdditionallyData, StatePaymentType, StateService } from "../types";
import Cookies from "js-cookie";

export function getReservation() {
    const reservationId = Cookies.get("reservationId");
    const token = Cookies.get("access_token");

    if (!reservationId || !token) {
        console.warn("No reservationId or access_token found, skipping request");
        return Promise.reject(new Error("No reservationId or token")); // Отменяем запрос
    }

    return api.get(`/reservation/${reservationId}/`, {
        headers: { Authorization: `Bearer ${token}` },
    });
}

export function changeStateServiceApi(data: StateService) {
    return api.patch(`/reservation/${Cookies.get("reservationId")}/state-service/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}


export function createReservationServiceApi(data: ReservationServiceData) {
    return api.post(`/reservation/${Cookies.get("reservationId")}/reservation-services/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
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
                Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
        }
    );
}

export function getContactsApi() {
    return api.get("/users/contact-persons/", {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/", data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function deleteContactApi(id: number) {
    return api.delete(`/users/contact-persons/${id}/`, {
        headers: {
            Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
    });
}

export function changeRoute() {
    return api.patch(`/reservation/${Cookies.get("reservationId")}/route-movement/`, { api: 1 }, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}


export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function addAddressApi(data: { address: number | null }) {
    return api.patch(`/reservation/${Cookies.get("reservationId")}/state-address/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function addContactPersonApi(id: number, data: { contact_person: number | undefined }) {
    return api.patch(`/reservation/${id}/state-contact/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function addPaymentApi(data: StatePaymentType) {
    return api.patch(`/reservation/${Cookies.get("reservationId")}/state-payment/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function getAdditional() {
    return api.get('/directories/services-additional-details/', {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function addAdditionally(data: StateAdditionallyData) {
    return api.patch(`/reservation/${Cookies.get("reservationId")}/state-additionally/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    })
}

export function updateReservationStep(data: { state: string }) {
    const reservationId = Cookies.get("reservationId");
    console.log("Reservation ID:", reservationId);
    console.log("Отправляем запрос на:", `/reservation/${reservationId}/state-changes/`);
    console.log("Payload:", data);

    if (!reservationId) {
        console.error("Ошибка: Reservation ID отсутствует в localStorage");
        return Promise.reject(new Error("Reservation ID is missing"));
    }

    return api.patch(`/reservation/${reservationId}/state-changes/`, data, {
        headers: {
            "Authorization": `Bearer ${Cookies.get("access_token")}`
        }
    }).catch(error => {
        console.error("Ошибка при отправке запроса:", error.response?.data || error.message);
        throw error;
    });
}

