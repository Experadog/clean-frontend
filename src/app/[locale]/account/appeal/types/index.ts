import { PeriodKey } from "@/utls";
import { User } from "../Appeal";

export type ServiceNameType = {
  id: number;
  name_en: string;
  name_ky: string;
  name_ru: string;
};

export type ServicesType = {
  cleaning_area: number;
  service: ServiceNameType;
  id: number;
  price: number;
  unit: string;
  category_id: number;
  discount_percentage: number;
  discount_currency: number;
  complexity_factor: number;
};

export type ReservationItemType = {
  id: number;
  company: {
    name: string;
    logo: string;
    slug: string;
    id: number;
  };
  contact_person: {
    id: number,
    first_name: string,
    last_name: string,
    middle_name: string,
    phone: string,
    contact_person: string
  },
  reservation_services: ServicesType[];
  date_time_of_cleaning: string;
  additional_information: string;
  regularity: PeriodKey;
  status: string;
  type_of_room: number;
  price: number;
  order_type: number;
  manager: string;
  address: string;
  phones: {
    is_whatsapp: boolean;
    phone: string;
  }[];
  patronymic: string;
  last_name: string;
  first_name: string;
  promo: string;
};

export type TableProps = {
  data: ReservationItemType[];
  activeTab: number;
  user: User;
};