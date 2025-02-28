import { AddressCard } from "./AddressCard";
import { AddNewAddressCard } from "./AddNewAddressCard";

export default function MyAddresses() {
  const addresses = [
    {
      id: 0,
      city: 10,
      address: "г. Бишкек, ул. Тыныстанова №22",
      house_number: 64,
      number_of_apartments: 99,
      entrance_number: 996777889898,
      floor: 6,
      intercom_code: "000000",
      is_default: false,
      additional_information: "Дополнительная инфю",
      contact_person: "Брат, там все дела"
    },
    {
      id: 1,
      city: 20,
      address: "г. Бишкек, ул. Манаса, дом: №22",
      house_number: 64,
      number_of_apartments: 98,
      entrance_number: 996777889898,
      floor: 5,
      intercom_code: "111111",
      is_default: false,
      additional_information: "Доп инфю",
      contact_person: "Брат, там все дела"
    },
  ];


  return (
    <div className="my-6 p-6 bg-white rounded-xl h-screen">
      <h2 className="font-medium text-2xl mb-7">Мои адреса</h2>
      <div className="grid grid-cols-2 gap-4 tablet:grid-cols-1">
        <AddressCard 
          addressData={addresses}
        />
        <AddNewAddressCard />
      </div>
    </div>
  );
}
