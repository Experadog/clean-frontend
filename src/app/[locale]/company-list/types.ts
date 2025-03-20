export type CompanyItemType = {
  services: [];
  name: string;
  id: number;
  logo: string;
  background_photo: string;
  certified_company: boolean;
  slug: string;
  is_favorite: boolean,
};

export type Locale = "ru" | "ky" | "en";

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