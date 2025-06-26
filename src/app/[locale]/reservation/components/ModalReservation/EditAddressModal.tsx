import { formatPhoneNumber } from "@/utls";
import debounce from "lodash/debounce";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
    createContactPerson,
    deleteContactPerson,
    getContactPersons,
    updateContactPerson,
} from "../../api/api";
import { AddressData, CityItemType, ContactType } from "../../types";

type EditAddressModalProps = {
    isOpen: boolean;
    onClose: () => void;
    addressData: AddressData;
    onUpdate: (updatedData: AddressData) => void;
    cityes: CityItemType[];
};

export default function EditAddressModal({
    isOpen,
    onClose,
    addressData,
    onUpdate,
    cityes,
}: EditAddressModalProps) {
    const [formData, setFormData] = useState<AddressData>(addressData);
    const [contacts, setContacts] = useState<ContactType[]>([]);
    const t = useTranslations();

    useEffect(() => {
        if (isOpen && addressData.id) {
            getContactPersons(addressData.id)
                .then((res) => setContacts(res.data.results))
                .catch((err) =>
                    console.error("Ошибка при получении контактов:", err)
                );
        }
    }, [isOpen, addressData.id]);

    useEffect(() => {
        if (addressData) {
            setFormData(addressData);
        }
    }, [addressData]);

    const createContactDebounced = useRef(
        debounce((contact, addressId, index, updatedContacts, setContacts) => {
            createContactPerson(addressId, contact)
                .then((res) => {
                    updatedContacts[index] = { ...res.data, isNew: false };
                    setContacts([...updatedContacts]);
                })
                .catch((err) =>
                    console.error("Ошибка при создании контакта:", err)
                );
        }, 600)
    ).current;

    const handleAddContact = () => {
        setContacts((prev) => [
            ...prev,
            { first_name: "", phone: "", contact_person: "", isNew: true },
        ]);
    };

    const handleContactChange = (
        index: number,
        field: keyof ContactType,
        value: string
    ) => {
        const updatedContacts = [...contacts];
        updatedContacts[index] = { ...updatedContacts[index], [field]: value };
        setContacts(updatedContacts);

        const contact = updatedContacts[index];
        const allFieldsFilled =
            contact.first_name.trim() &&
            contact.phone.trim() &&
            contact.contact_person.trim();

        if (contact.id) {
            updateContactPerson(addressData.id, contact.id, {
                [field]: value,
            }).catch((err) =>
                console.error("Ошибка при обновлении контакта:", err)
            );
        } else if (allFieldsFilled && contact.isNew) {
            const contactToSend = {
                first_name: contact.first_name.trim(),
                phone: contact.phone.trim(),
                contact_person: contact.contact_person.trim(),
            };

            createContactDebounced(
                contactToSend,
                addressData.id,
                index,
                updatedContacts,
                setContacts
            );
        }
    };

    const handleRemoveContact = (index: number) => {
        const contactId = contacts[index].id;
        if (contactId) {
            deleteContactPerson(addressData.id, contactId)
                .then(() => {
                    setContacts((prev) => prev.filter((_, i) => i !== index));
                })
                .catch((err) =>
                    console.error("Ошибка при удалении контакта:", err)
                );
        } else {
            // Удаляем временный контакт без id
            setContacts((prev) => prev.filter((_, i) => i !== index));
        }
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
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[1000]">
            <div className="bg-white p-6 rounded-lg shadow-lg max-h-[100vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">
                    {t("addressEdit")}
                </h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
                        <div
                            className="flex flex-col gap-2 city"
                            style={{ width: "100%" }}
                        >
                            <label className="text-sm font-normal">{t("city")}</label>
                            <select
                                className="bg-[#FFFFFF] h-[57px] border border-[#E0E5ED] py-[15px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                                name="city"
                                onChange={handleChange}
                                value={formData.city}
                            >
                                <option value="0">{t("selectCity")}</option>
                                {Array.isArray(cityes) &&
                                    cityes.map((city: CityItemType) => (
                                        <option key={city.id} value={city.id}>
                                            {city.name}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div className="flex flex-col flex-1 gap-2">
                            <label className="text-sm font-normal">{t("address")}</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("address")}
                            />
                        </div>
                    </div>

                    <div className="flex flex-row justify-between flex-wrap gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("houseNumber")}
                            </label>
                            <input
                                type="text"
                                name="house_number"
                                value={formData.house_number}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("houseNumber")}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("apartmentNumber")}
                            </label>
                            <input
                                type="number"
                                min="0"
                                name="number_of_apartments"
                                value={formData.number_of_apartments || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("apartmentNumber")}
                            />
                        </div>
                    </div>

                    <div className="flex flex-row flex-wrap justify-between gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("entranceNumber")}
                            </label>
                            <input
                                type="number"
                                min="0"
                                name="entrance_number"
                                value={formData.entrance_number || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("entranceNumber")}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">{t("floor")}</label>
                            <input
                                type="number"
                                name="floor"
                                value={formData.floor || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("floor")}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("intercomode")}
                            </label>
                            <input
                                type="number"
                                min="0"
                                name="intercom_code"
                                value={formData.intercom_code || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("intercomode")}
                            />
                        </div>
                    </div>

                    <div className="relative mb-4">
                        <div className="flex flex-col gap-1 mb-5">
                            <h3 className="text-[#000000] font-medium text-xl">
                                {t("contactPerson")}
                            </h3>
                            <p className="text-[#767E8C] font-base font-normal">
                                {t("canYouProvideAdditional")}
                            </p>
                        </div>
                        {contacts.map((contact, index) => (
                            <div
                                key={contact.id || index}
                                className="flex flex-row flex-wrap justify-between gap-3 mb-4"
                            >
                                <div className="flex flex-col gap-2 flex-1">
                                    <label className="text-sm font-normal">
                                        {t("name")}
                                    </label>
                                    <input
                                        placeholder="Имя"
                                        className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                        value={contact.first_name}
                                        onChange={(e) =>
                                            handleContactChange(
                                                index,
                                                "first_name",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>
                                <div className="flex flex-col gap-2 flex-1">
                                    <label className="text-sm font-normal">
                                        {t("phoneNumber")}
                                    </label>
                                    <input
                                        placeholder={t("phoneNumber")}
                                        className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                        value={formatPhoneNumber(
                                            contact.phone.startsWith("996")
                                                ? `+${contact.phone}`
                                                : contact.phone.startsWith(
                                                    "+996"
                                                )
                                                    ? contact.phone
                                                    : `+996${contact.phone}`
                                        )}
                                        onChange={(e) => {
                                            const input = e.target.value;

                                            const cleaned = input.replace(
                                                /\D/g,
                                                ""
                                            );

                                            const localNumber =
                                                cleaned.startsWith("996")
                                                    ? cleaned.slice(3, 12)
                                                    : cleaned.slice(0, 9);

                                            const newValue =
                                                "+996" + localNumber;

                                            handleContactChange(
                                                index,
                                                "phone",
                                                newValue
                                            );
                                        }}
                                    />
                                </div>
                                <div className="flex flex-col gap-2 flex-1">
                                    <label className="text-sm font-normal">
                                        {t("contactPerson")}
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            placeholder={t("contactPerson")}
                                            className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] flex-1"
                                            value={contact.contact_person}
                                            onChange={(e) =>
                                                handleContactChange(
                                                    index,
                                                    "contact_person",
                                                    e.target.value
                                                )
                                            }
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveContact(index)
                                            }
                                            className="text-red-500 hover:text-red-700 transition z-10"
                                        >
                                            <div className="w-8 h-8 flex items-center justify-center">
                                                <Image
                                                    src="/delete-red.svg"
                                                    alt="delete"
                                                    width={20}
                                                    height={20}
                                                />
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={handleAddContact}
                            className="bg-[#DBE8FF] border px-4 py-2 rounded-full text-sm text-[#4182F9] mt-5"
                        >
                            {contacts.length > 0
                                ? `+ ${t("addAnotherContact")}`
                                : `+ ${t("linkContact")}`}
                        </button>
                    </div>

                    <div className="flex flex-row flex-wrap justify-between gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("additionalInformation")}
                            </label>
                            <textarea
                                name="additional_information"
                                value={formData.additional_information || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] resize-none"
                                placeholder={t("includeNotesHere")}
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
                            {t("cancel")}
                        </button>
                        <button
                            type="submit"
                            className="px-10 py-3 bg-[#1A78F2] text-white rounded-full"
                        >
                            {t("save")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
