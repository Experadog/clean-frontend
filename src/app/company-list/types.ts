export type CompanyItemType = {
  name: string;
  id: number;
  logo: string;
  services: [];
  background_photo: string;
  certified_company: boolean
};

export type CategoryType = {
  id: number;
  name_ru: string;
  children: CategoryChildren[]
}

export type CategoryChildren = {
  id: number;
  name_ru: string
}
