import { StaticImport } from "next/dist/shared/lib/get-img-props";
import { StaticImageData } from "next/image";

export type PageProps = {
    params: {
        slug: string;
    };
};

export type FavoriteType = {
    id: number;
    company: number;
};

export interface City {
    id: number;
    name: string;
    name_ru?: string;
    name_ky?: string;
    name_en?: string;
    slug?: string;
}

export type DetailCompany = {
    id: number;
    name: string;
    description: string;
    description_en: string;
    description_ky: string;
    description_ru: string;
    logo: string | StaticImageData;
    address: string;
    city?: City;
    social_network: [];
    background_photo: string | StaticImageData;
    equipment: string[]
    company_numbers: CompanyNumbersType[];
    certified_company: boolean;
    phone: string;
    settings: {
        is_company: boolean
        is_counterparties: boolean
        is_employees: boolean
        is_leads: boolean
        is_memos: boolean
        is_orders: boolean
        is_settings: boolean
        is_tasks: boolean
        is_widgets: boolean
    }
}

export type SocialNetwork = {
    link: string;
    social_network: string;
    id: number
}

export type ServiceItemType = {
    service: {
        name_ru: string
        name_en: string
        name_ky: string
    }
    id: number
    price: number
    icon: string
    unit: string
}

export type CategoryType = {
    id: number;
    icon: string;
    serviceId: number | null | undefined;
    children?: CategoryChildren[];
    onChangeService: (value: number) => void;
    name_ru: string;
    name_ky: string;
    name_en: string
}

export type CategoryChildren = {
    name_ru: string;
    name_ky: string;
    name_en: string;
    id: number;
    icon: string;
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

export type EmployersType = {
    id: number,
    first_name: string,
    last_name: string,
    avatar: string,
    is_favorite: string,
}

export type FaqsType = {
    id: number,
    question_ru: string,
    question_ky: string,
    question_en: string,
    answer_ru: string,
    answer_ky: string,
    answer_en: string
}

export type CompanyNumbersType = {
    id: number,
    phone_number: string
}