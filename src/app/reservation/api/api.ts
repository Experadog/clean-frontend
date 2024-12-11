import { api } from "@/app/axios";
import { AddressData, ContactTypeData, ReservationServiceData, StateAdditionallyData, StatePaymentType, StateService } from "../types";

export function getReservation() {
    return api.get(`/reservation/${localStorage.getItem("reservationId")}/`, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function changeStateServiceApi(data: StateService, id: number) {
    return api.patch(`/reservation/${id}/state-service/`, data,{headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}


export function createReservationServiceApi(id: number | undefined, data: ReservationServiceData) {
    return api.post(`/reservation/${id}/reservation-services/`,data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}
export function getContactsApi() {
    return api.get("/users/contact-persons/", {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}


export function createContactsApi(data: ContactTypeData) {
    return api.post("/users/contact-persons/",data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function changeRoute(id: number) {
    return api.patch(`/reservation/${id}/route-movement/`,{api: 1}, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}


export function createAddress(data: AddressData) {
    return api.post(`/users/addresses/`, data,  {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function addAddressApi(id: number, data: {address: number | undefined}) {
    return api.patch(`/reservation/${id}/state-address/`, data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function addContactPersonApi(id:number, data: {contact_person: number | undefined}) {
    return api.patch(`/reservation/${id}/state-contact/`,data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function addPaymentApi(id: number, data: StatePaymentType) {
    return api.patch(`/reservation/${id}/state-payment/`,data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function getAdditional() {
    return api.get('/directories/services-additional-details/',  {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

export function addAdditionally(id: number,data: StateAdditionallyData) {
    return api.patch(`/reservation/${id}/state-additionally/`, data, {headers :{
        "Authorization": `Bearer ${sessionStorage.getItem('access')}`
    }})
}

