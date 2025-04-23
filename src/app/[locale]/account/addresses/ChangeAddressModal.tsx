import { useEffect, useState } from "react";
import { AddressData } from "../../reservation/types";
import { CityItemType } from "../../company-list/types";
// import { useTranslations } from "use-intl";

type ChangeAddressModalProps = {
  isOpen: boolean;
  onClose: () => void;
  addressData: AddressData;
  onUpdate: (updatedData: AddressData) => void;
  cityes: CityItemType[];
};

export default function ChangeAddressModal({
  isOpen,
  onClose,
  addressData,
  onUpdate,
  cityes,
}: ChangeAddressModalProps) {
  // const t = useTranslations();
  const [formData, setFormData] = useState<AddressData>(addressData);

  useEffect(() => {
    if (isOpen) {
      setFormData(addressData);
    }
  }, [isOpen, addressData]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    const contactFields = ["first_name", "contact_person", "phone"];
    if (contactFields.includes(name)) {
      const sanitizedValue =
        name === "phone" ? value.replace(/\D/g, "") : value;

      setFormData((prev) => {
        // Клонируем массив контактных лиц
        const updatedContactPersons = [...(prev.contact_persons || [])];

        // Проверка на наличие первого элемента
        if (updatedContactPersons.length === 0) {
          updatedContactPersons.push({
            id: 0,
            first_name: "",
            contact_person: "",
            phone: "",
          });
        }

        // Обновляем данные первого контактного лица
        updatedContactPersons[0] = {
          ...updatedContactPersons[0],
          [name]: sanitizedValue,
        };

        // Возвращаем обновленное состояние
        return {
          ...prev,
          contact_persons: updatedContactPersons,
        };
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name === "city" ? Number(value) : value,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData || !formData.id) {
      console.error("Ошибка: отсутствует ID адреса.", formData);
      return;
    }
    onUpdate({
      ...formData,
      city:
        typeof formData.city === "object" && formData.city !== null
          ? (formData.city as { id: number }).id
          : formData.city,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 pt-4 flex items-center justify-center bg-black bg-opacity-50 z-20">
      <div className="bg-white p-6 rounded-lg shadow-lg max-h-[90vh] mobile:max-h-[100vh] overflow-y-auto border">
        <h2 className="text-xl font-semibold mb-4">Редактировать адрес</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
            <div className="flex flex-col gap-2 city" style={{ width: "100%" }}>
              <label className="text-sm font-normal">Город</label>
              <select
                className="bg-[#FFFFFF] h-[57px] border border-[#E0E5ED] py-[15px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                name="city"
                onChange={handleChange}
                value={formData.city}
              >
                <option value="0">Выберите город</option>
                {Array.isArray(cityes) &&
                  cityes.map((city: CityItemType) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex flex-col flex-1 gap-2">
              <label className="text-sm font-normal">Адрес</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Адрес"
              />
            </div>
          </div>

          <div className="flex flex-row justify-between flex-wrap gap-3">
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">Номер дома</label>
              <input
                type="text"
                name="house_number"
                value={formData.house_number}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Номер дома"
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">Номер квартиры</label>
              <input
                type="number"
                min="0"
                name="number_of_apartments"
                value={formData.number_of_apartments || ""}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Квартира"
              />
            </div>
          </div>

          <div className="flex flex-row flex-wrap justify-between gap-3">
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">Номер подъезда</label>
              <input
                type="number"
                min="0"
                name="entrance_number"
                value={formData.entrance_number || ""}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Подъезд"
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">Этаж</label>
              <input
                type="number"
                name="floor"
                value={formData.floor || ""}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Этаж"
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">Код Домофона</label>
              <input
                type="number"
                min="0"
                name="intercom_code"
                value={formData.intercom_code || ""}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="Домофон"
              />
            </div>
          </div>

          {/* <div className="flex flex-col gap-2 border-[#D2D2D2] pt-4">
            <h2 className="text-[#000000] font-medium text-xl">
              {t("contactPerson")}
            </h2>
            <p className="text-[#767E8C] font-base font-normal pt-[6px]">
              {t("canYouProvideAdditional")}
            </p>
          </div>
          <div className="grid grid-cols-3 laptop:grid-cols-1 justify-between gap-6">
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">{t("name")}</label>
              <input
                name="first_name"
                onChange={handleChange}
                value={formData.contact_persons?.[0]?.first_name || ""}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder={t("name")}
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">
                {t("contactPerson")}
              </label>
              <input
                name="contact_person"
                onChange={handleChange}
                value={formData.contact_persons?.[0]?.contact_person || ""}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder={t("brotherSister")}
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">{t("phoneNumber")}</label>
              <input
                name="phone"
                onChange={handleChange}
                value={formData.contact_persons?.[0]?.phone || ""}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                placeholder="+996"
              />
            </div>
          </div> */}

          <div className="flex flex-row flex-wrap justify-between gap-3">
            <div className="flex flex-col gap-2 flex-1">
              <label className="text-sm font-normal">
                Дополнительная информация
              </label>
              <textarea
                name="additional_information"
                value={formData.additional_information || ""}
                onChange={handleChange}
                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] resize-none"
                placeholder="Включите сюда примечания, такие как коды доступа, инструкции по парковке"
                rows={4}
              />
            </div>
          </div>
          <div className="flex justify-between mt-4">
            <button
              type="button"
              onClick={onClose}
              style={{
                borderColor: "black",
                borderWidth: "1px",
                borderStyle: "solid",
              }}
              className="px-8 py-3 text-black rounded-full"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-10 py-3 bg-[#1A78F2] text-white rounded-full"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
