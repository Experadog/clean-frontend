export type CompanyItemType = {
  services: ServiceChildren[];
  name: string;
  id: number;
  logo: string;
  background_photo: string;
  certified_company: boolean;
  slug: string;
  is_favorite?: boolean,
  city?: CityItemType,
};

export type CityItemType = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
  name: string;
}

export type ServiceType = {
  id: number
  service: CategoryChildren
  price: number
  unit: string
  icon: string
}

export type ServiceChildren = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
  icon: string;
}

export type Locale = "ky" | "ru" | "en";

export type CategoryChildren = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
  icon: string;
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