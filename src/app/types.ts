export type CategoryItemType = {
  id: number;
  icon: string;
  name_ru: string;
  name_en: string;
  name_ky: string;
  name?: string;
  children?: CategoryItemType[];
  additionally?: boolean;
};


export type AllServiceType = {
  id: number;
  icon: string;
  name_ru: string;
  name_en: string;
  name_ky: string;
  description_ru : string
  description_en : string
  description_ky : string  
  min_price: number;
  max_price: number;
  category_id: number | null;
  slug: string;
};

export enum RegularityEnums {
  one_time_cleaning = "Одноразовая уборка",
  weekly_cleaning = " Еженедельная уборка",
  every_two_weeks = "Каждые 2 недели",
  every_three_weeks = "Каждые 3 недели",
  every_four_weeks = "Каждые 4 недели",
  every_six_weeks = "Каждые 6 недели",
  every_eight_weeks = "Каждые 8 недели"
}

export enum PaymentEnum {
  in_cash = 'in_cash',
  bank_card = 'bank_card',
}

export enum StatusEnum {
  draft = 'draft',
  new_appeal = 'new_appeal',
  in_processing = 'in_processing',
  transferred_to_order = 'transferred_to_order',
  closed_unsuccessfully = 'closed_unsuccessfully'
}

export type ApiResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};