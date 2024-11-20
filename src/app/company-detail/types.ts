import { StaticImageData } from "next/image";

export type DetailCompany = {
    id: number;
    name: string;
    logo: string | StaticImageData;
    address: string;
    social_network: [];
    background_photo: string | StaticImageData;
}

export type SocialNetwork = {
    link: string;
    social_network: string;
    id: number
}