export type AddressFormData = {
  id: number;
  city: {
    id: number;
    name: string;
  };
  address: string;
  house_number: string;
  number_of_apartments: number | null;
  entrance_number: number | null;
  floor: number | null;
  intercom_code: string | null;
  additional_information: string;
  is_default?: boolean;
  contact_persons: {
    first_name: string;
    last_name: string;
    middle_name: string;
    contact_person: string;
    phone: string;
  }[];
}