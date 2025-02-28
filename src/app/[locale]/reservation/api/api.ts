import { api } from "@/app/axios";
import { AddressData, ContactTypeData, ReservationServiceData, StateAdditionallyData, StatePaymentType, StateService } from "../types";

export function getReservation() {
    return api.get(`/reservation/${localStorage.getItem("reservationId")}/`, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function changeStateServiceApi(data: StateService) {
    return api.patch(`/reservation/${localStorage.getItem("reservationId")}/state-service/`, data,{headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}


export function createReservationServiceApi(data: ReservationServiceData) {
    return api.post(`/reservation/${localStorage.getItem("reservationId")}/reservation-services/`,data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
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
    return api.get("/users/contact-persons/", {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/",data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function deleteContactApi(id: number) {
    return api.delete(`/users/contact-persons/${id}/`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access")}`,
      },
    });
  }

export function changeRoute() {
    return api.patch(`/reservation/${localStorage.getItem("reservationId")}/route-movement/`,{api: 1}, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}


export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data,  {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function addAddressApi(data: {address: number | null}) {
    return api.patch(`/reservation/${localStorage.getItem("reservationId")}/state-address/`, data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function addContactPersonApi(id:number, data: {contact_person: number | undefined}) {
    return api.patch(`/reservation/${id}/state-contact/`,data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function addPaymentApi(data: StatePaymentType) {
    return api.patch(`/reservation/${localStorage.getItem("reservationId")}/state-payment/`,data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function getAdditional() {
    return api.get('/directories/services-additional-details/',  {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function addAdditionally(data: StateAdditionallyData) {
    return api.patch(`/reservation/${localStorage.getItem("reservationId")}/state-additionally/`, data, {headers :{
        "Authorization": `Bearer ${localStorage.getItem('access')}`
    }})
}

export function updateReservationStep(data: { state: string }) {
    const reservationId = localStorage.getItem("reservationId");
    console.log("Reservation ID:", reservationId);
    console.log("Отправляем запрос на:", `/reservation/${reservationId}/state-changes/`);
    console.log("Payload:", data);

    if (!reservationId) {
        console.error("Ошибка: Reservation ID отсутствует в localStorage");
        return Promise.reject(new Error("Reservation ID is missing"));
    }

    return api.patch(`/reservation/${reservationId}/state-changes/`, data, {
        headers: {
            "Authorization": `Bearer ${localStorage.getItem('access')}`
        }
    }).catch(error => {
        console.error("Ошибка при отправке запроса:", error.response?.data || error.message);
        throw error;
    });
}

