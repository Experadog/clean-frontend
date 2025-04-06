import { PaymentEnum, RegularityEnums } from "../../types"

export type Locale = "ru" | "ky" | "en";

export type CategoryChildren = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
} & Record<`name_${Locale}`, string>;

export type ServiceType = {
    id: number
    service: CategoryChildren
    price: number
    unit: string
    icon: string
}

export type RoomType = {
    id: number
    name_ru: string
    name_ky: string
    name_en: string
}

export type ContactType = {
    id: number
    first_name: string
    contact_person: string
    phone: string
}

export type ContactTypeData = {
    first_name: string,

  phone: string,
  contact_person: string
}

export type StateService = {
  date_time_of_cleaning: Date,
  regularity: RegularityEnums,
  type_of_room: number
}

export type ReservationServiceData ={
  service: number,
  cleaning_area: number,
}

export type AddressData = {
  id: number;
  city: number,
  address: string,
  house_number: string,
  number_of_apartments: number | null,
  entrance_number: number | null,
  floor: number | null,
  intercom_code: string | null,
  is_default: boolean,
  additional_information: string
  contact_persons?: ContactType[];
}

export type StatePaymentType =  {
  payment_method: PaymentEnum | null,
  acceptance: boolean,
  agreement: boolean
}

export type StateAdditionallyData = {
  additional_information: string,
  additionally: number[]
}

export type CityItemType = {
  id: number
  name: string
}

export type AdditionalData = {
  "additional_information": "string",
  "additionally": [
    0
  ]
}

export type AdditionalType = {
  id: number,
  name_ru: string,
  name_ky: string,
  name_en: string,
  description_ru: string,
  description_ky: string,
  description_en: string,
  selections: SelectionsItem[]
}

export type SelectionsItem = {
  id: number,
  name_ru: string,
  name_ky: string,
  name_en: string
}

export type AddresItemType = {
  id: number,
      city: {
        id: number,
        name: string
      },
      address: string,
      house_number: number,
      number_of_apartments: number,
      entrance_number: number,
      floor: number,
      intercom_code: string,
      is_default: boolean,
      additional_information: string,
      contact_persons: {
        id: number;
        first_name: string;
        phone: string;
        contact_person: string;
      }[];
}



