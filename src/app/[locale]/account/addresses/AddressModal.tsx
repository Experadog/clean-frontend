"use client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "./components/Input";
import { TextArea } from "./components/TextArea";
import { getCityes } from "../api/api";
import { CityItemType } from "../../reservation/types";
import { useReservationContext } from "@/Context/ReservationContext";

export interface AddressFormData {
  city: number;
  address: string;
  house_number: string;
  number_of_apartments: number | null;
  entrance_number: number | null;
  floor: number | null;
  intercom_code: string | null;
  additional_information: string;
  contact_name: string;
  contact_relation: string;
  contact_phone: string;
}

interface FormErrors {
  [key: string]: boolean;
}

interface AddressModalProps {
  formData: AddressFormData;
  onClose: () => void;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  onSubmit: () => void;
  isOpen: boolean;
  setFormData: (data: AddressFormData) => void;
  errors: FormErrors;
}

export default function AddressModal({
  formData,
  onClose,
  onChange,
  onSubmit,
  setFormData,
  isOpen,
  errors,
}: AddressModalProps) {
  const cityes = useQuery({
    queryKey: ["list-address"],
    queryFn: () => getCityes(),
    select: (data) => data.data,
  });

  const { isMobile } = useReservationContext();

  if (!isOpen) return null;

  const handleClose = () => {
    setFormData({
      city: 0,
      address: "",
      house_number: "",
      number_of_apartments: null,
      entrance_number: null,
      floor: null,
      intercom_code: null,
      additional_information: "",
      contact_name: "",
      contact_relation: "",
      contact_phone: "",
    });
    onClose();
  };

  return (
    <div
      className={`w-full absolute top-0 flex justify-start items-center z-20 py-5 mobile:p-0 mobile:m-0 ${
        isMobile ? "" : "h-screen"
      }`}
    >
      <div className="bg-white p-6 rounded-xl w-[500px] border shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Добавить новый адрес</h2>

        <label>Город</label>
        <select
          name="city"
          value={formData.city}
          onChange={onChange}
          className="w-full rounded-[10px] border p-[12px] text-md my-2"
        >
          <option value="0">Выберите город</option>
          {cityes.data?.results.map((city: CityItemType) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
        <Input
          label="Адрес"
          name="address"
          value={formData.address}
          onChange={onChange}
        />

        <div className="grid grid-cols-2 gap-2 mobile:grid-cols-1">
          <Input
            type="number"
            label="Номер дома"
            placeholder="Номер дома"
            name="house_number"
            value={formData.house_number}
            onChange={onChange}
          />
          <Input
            type="number"
            label="Номер кв"
            placeholder="Номер кв"
            name="number_of_apartments"
            value={formData.number_of_apartments}
            onChange={onChange}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-2 mobile:grid-cols-1">
          <Input
            type="number"
            label="Подъезд"
            placeholder="Подъезд"
            name="entrance_number"
            value={formData.entrance_number}
            onChange={onChange}
          />
          <Input
            type="number"
            label="Этаж"
            placeholder="Этаж"
            name="floor"
            value={formData.floor}
            onChange={onChange}
          />
          <Input
            type="number"
            label="Код домофона"
            placeholder="Код домофона"
            name="intercom_code"
            value={formData.intercom_code}
            onChange={onChange}
          />
        </div>

        <h3 className="font-medium text-lg mt-4">Контактное лицо</h3>
        <p className="text-sm font-nomal text-[#767E8C]">
          Включите сюда примечания, такие как коды доступа, инструкции по
          парковке
        </p>

        <div className="grid grid-cols-3 gap-2 mt-2 mobile:grid-cols-1">
          <Input
            label="Имя"
            placeholder="Имя"
            name="contact_name"
            value={formData.contact_name}
            onChange={onChange}
            errors={errors}
          />
          <Input
            label="Контактное лицо"
            placeholder="Контактное лицо"
            name="contact_relation"
            value={formData.contact_relation}
            onChange={onChange}
          />
          <Input
            type="number"
            label="Телефон"
            placeholder="Телефон"
            name="contact_phone"
            value={formData.contact_phone}
            onChange={onChange}
            errors={errors}
          />
        </div>

        <h3 className="font-semibold mt-4">Дополнительная информация</h3>
        <TextArea
          placeholder="Примечания"
          name="additional_information"
          value={formData.additional_information}
          onChange={onChange}
        />

        <div className="flex justify-between mt-4">
          <button
            onClick={handleClose}
            className="border-[#000000] border bg-white text-[#000000] px-[30px] py-[13px] rounded-[188px] hover:scale-105 active:scale-90 transition duration-200"
          >
            Отмена
          </button>
          <button
            onClick={onSubmit}
            className={`bg-[#1A78F2] text-white px-[30px] py-[13px] rounded-[188px] hover:scale-105 active:scale-90 transition duration-200 ${
              errors.contact_name || errors.contact_phone
                ? "bg-[#767E8C] cursor-not-allowed"
                : "bg-[#1A78F2]"
            }`}
            disabled={errors.contact_name || errors.contact_phone}
          >
            Добавить
          </button>
        </div>
      </div>
    </div>
  );
}
