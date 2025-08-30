import { CompanyNumbersType } from "@/app/[locale]/[slug]/types";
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

export type AddressType = {
  id: number;
  city: {
    id: number;
    name: string;
  };
  address: string;
  house_number: string;
  number_of_apartments: number;
  entrance_number: string | null;
  floor: string | null;
  intercom_code: string | null;
  is_default: boolean;
  additional_information: string;
  address_contact_persons: {
    id: number;
    contact_person: string;
    first_name: string;
    last_name: string | null;
    middle_name: string | null;
    phone: string;
  }[];
}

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
  manager: {
    id: number;
    first_name: string;
    last_name: string;
  };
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

export type AppealType = {
  id: number;
  first_name: string;
  last_name: string;
  patronymic: string;
  phones: {
    phone: string;
    is_whatsapp: boolean;
  }[];
  email: string;
  date_time_of_cleaning: string;
  address: AddressType;
  reservation_services: ServicesType[];
  state: string;
  status: string;
  promocode: string;
  type_of_appeal: number;
  type_of_room: number;
  order_type: number;
  user: number;
  manager: {
    avatar: string;
    first_name: string;
    id: number;
    is_favorite: boolean;
    last_name: string;
  };
  additional_information: string;
  price: number;
  regularity: PeriodKey;
  company: {
    id: string;
    logo: string;
    name: string;
    slug: string;
    phone: string;
    company_numbers: CompanyNumbersType[]
  };
  additionally: number[];
  closed_unsuccessfully_description: string;
}

export type TablePropsForAppeals = {
  data: ReservationItemType[];
  activeTab: number;
  user: User;
};

export type TablePropsForOrders = {
  data: OrdersItemType[];
  activeTab: number;
  user: User;
};

export type TypesOfAppealsDataProps = {
  id: number,
  name: string,
  by_default: boolean
}

export type OrderTypesDataProps = {
  id: number,
  name: string
}

export type SelectionsType = {
  id: number,
  name_ru: string,
  name_ky: string,
  name_en: string
}

export type ServicesAdditionalDetails = {
  id: number,
  name_ru: string,
  name_ky: string,
  name_en: string,
  description_ru: string,
  description_ky: string,
  description_en: string,
  selections: SelectionsType[],
}

export type OrdersItemType = {
  id: number,
  reservation: {
    id: number,
    date_time_of_cleaning: string,
    reservation_services: {
      id: 0,
      service: string
    }[],
    phones: string,
    first_name: string,
    last_name: string,
    patronymic: string,
    price: string
  },
  status: string,
}

export type OrderType = {
  id: number,
  reservation: {
    id: number,
    created: string,
    modified: string,
    company: {
      id: number,
      name: string,
      slug: string,
      logo: string,
      phone: string,
      company_numbers: {
        id: number,
        phone_number: string
      }[],
      address: string,
      working_hours: {
        id: number,
        day: string,
        start_time: string,
        end_time: string,
        is_closed: true
      }[],
      description: string
    },
    address: {
      id: number,
      city: {
        id: number,
        name: string,
        name_ru: string,
        name_ky: string,
        name_en: string
      },
      address: string,
      house_number: string,
      number_of_apartments: number,
      entrance_number: number,
      floor: number,
      intercom_code: string,
      is_default: true,
      additional_information: string,
      address_contact_persons: {
        id: number,
        first_name: string,
        last_name: string,
        middle_name: string,
        contact_person: string,
        phone: string
      }[]
    },
    reservation_services: {
      id: number,
      service_name: string,
      unit: string,
      price: number,
      category_id: number,
      created: string,
      modified: string,
      cleaning_area: number,
      discount_currency: number,
      discount_percentage: number,
      complexity_factor: number,
      reservation: number,
      service: number
    }[],
    date_time_of_cleaning: string,
    first_name: string,
    last_name: string,
    patronymic: string,
    phones: string,
    manager: {
      id: number,
      first_name: string,
      last_name: string,
      avatar: string,
      is_favorite: string
    },
    payment_method: string,
    type_of_appeal: number,
    order_type: number,
    status: string,
    regularity: PeriodKey,
    additional_information: string,
    type_of_room: number,
    additionally: number[],
    acceptance: true,
    agreement: true,
    price: number
  },
  status: string,
  foreman: {
    id: number,
    first_name: string,
    last_name: string,
    avatar: string,
    is_favorite: string
  },
  performers: {
    id: number,
    first_name: string,
    last_name: string,
    avatar: string,
    is_favorite: string
  }[]
}