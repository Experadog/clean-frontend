import { StaticImport } from "next/dist/shared/lib/get-img-props";
import { StaticImageData } from "next/image";

export type DetailCompany = {
    id: number;
    name: string;
    logo: string | StaticImageData;
    address: string;
    social_network: [];
    background_photo: string | StaticImageData;
    equipment: []
}

export type SocialNetwork = {
    link: string;
    social_network: string;
    id: number
}

export type ServiceItemType = {
    service: string
    id: number
    price: number
    service_name?: string
}

export type GalleryItemType = {
    id: number;
    after_photo: string | StaticImport;
    before_photo: string | StaticImport;
}

export type WorkTimesItemType = {
    id: number,
    day: string,
    is_closed: boolean,
    start_time: string,
    end_time: string
}

export type EmployersType= {
    id: number,
    first_name: string,
}

export type FaqsType = {
    answer: string,
    question: string,
    shadow?: boolean
}
