export type CategoryItemType = {
    id: number;
    icon: string;
    name_ru: string | null;
    children?: [];
  };


  export type AllServiceType = CategoryItemType & {
    max_price: number
    min_price:number
  }