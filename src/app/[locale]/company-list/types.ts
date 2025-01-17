export type CompanyItemType = {
  name: string;
  id: number;
  logo: string;
  services: [];
  background_photo: string;
  certified_company: boolean;
  slug: string;
  is_favorite: boolean,
  currentLocale: string,
};

export type CategoryType = {
  id: number;
  name_ru: string | string[] | undefined;
  children: CategoryChildren[]
  icon: string
}

export type CategoryChildren = {
  id: number;
  name_ru: string
}