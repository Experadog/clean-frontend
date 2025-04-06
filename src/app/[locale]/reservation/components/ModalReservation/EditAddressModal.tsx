import { useEffect, useRef, useState } from "react";
import { AddressData, CityItemType, ContactType } from "../../types";

type EditAddressModalProps = {
    isOpen: boolean;
    onClose: () => void;
    addressData: AddressData;
    onUpdate: (updatedData: AddressData) => void;
    cityes: CityItemType[];
    allContacts: ContactType[];
};

export default function EditAddressModal({
    isOpen,
    onClose,
    addressData,
    onUpdate,
    cityes,
    allContacts,
}: EditAddressModalProps) {
    const [formData, setFormData] = useState<AddressData>(addressData);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownOpen(false);
            }
        };

        if (dropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownOpen]);

    useEffect(() => {
        if (addressData) {
            setFormData(addressData);
        }
    }, [addressData]);

    const toggleContactLocal = (contact: ContactType) => {
        setFormData((prev) => {
            const current = prev.contact_persons || [];
            const exists = current.some((c) => c.id === contact.id);
            return {
                ...prev,
                contact_persons: exists
                    ? current.filter((c) => c.id !== contact.id)
                    : [...current, contact],
            };
        });
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">
                    Редактировать адрес
                </h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
                        <div
                            className="flex flex-col gap-2 city"
                            style={{ width: "100%" }}
                        >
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
                            <label className="text-sm font-normal">
                                Номер дома
                            </label>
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
                            <label className="text-sm font-normal">
                                Номер квартиры
                            </label>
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
                            <label className="text-sm font-normal">
                                Номер подъезда
                            </label>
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
                            <label className="text-sm font-normal">
                                Код Домофона
                            </label>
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

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="bg-[#DBE8FF] border px-4 py-2 rounded-full text-sm text-[#4182F9]"
                        >
                            + Добавить еще контактное лицо
                        </button>

                        {dropdownOpen && (
                            <div
                                className="absolute mt-2 max-w-md w-full bg-white border rounded-lg shadow-lg z-10 p-4"
                                ref={dropdownRef}
                            >
                                {allContacts.map((contact) => (
                                    <label
                                        key={contact.id}
                                        className="flex items-center gap-2 py-1"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={
                                                formData.contact_persons?.some(
                                                    (c) => c.id === contact.id
                                                ) || false
                                            }
                                            onChange={() =>
                                                toggleContactLocal(contact)
                                            }
                                        />
                                        <span>{contact.first_name},</span>
                                        <span>{contact.contact_person},</span>
                                        <span>+{contact.phone}</span>
                                    </label>
                                ))}
                            </div>
                        )}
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
