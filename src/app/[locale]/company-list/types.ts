export type CompanyItemType = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
  logo: string;
  services: [];
  background_photo: string;
  certified_company: boolean;
  slug: string;
  is_favorite: boolean,
};

export type Locale = "ru" | "ky" | "en";

// Тип для дочерней категории
export type CategoryChildren = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  id: number;
} & Record<`name_${Locale}`, string>;

// Основной тип категории
export type CategoryType = {
  id: number;
  icon: string;
  serviceId: number | null | undefined;
  children?: CategoryChildren[];
  onChangeService: (value: string) => void;
  name_ru: string;
  name_ky: string;
  name_en: string;
} & Record<`name_${Locale}`, string>;