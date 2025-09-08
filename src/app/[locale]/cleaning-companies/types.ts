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
  slug?: string;
  id: number;
  icon: string;
}

export type Locale = "ky" | "ru" | "en";

export type CategoryChildren = {
  service_id?: number;
  slug?: string;
  name_ru: string;
  name_ky: string;
  name_en: string;
  description_ru?: string;
  description_ky?: string;
  description_en?: string;
  id: number;
  icon: string;
}

export type CategoryType = {
  id: number;
  slug?: string;
  icon: string;
  subcategoryId: number | null | undefined;
  children?: CategoryChildren[];
  name_ru: string;
  name_ky: string;
  name_en: string
  description_ru?: string;
  description_ky?: string;
  description_en?: string;
}