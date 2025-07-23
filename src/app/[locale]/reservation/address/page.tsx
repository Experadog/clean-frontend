"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import {
    deleteAddress,
    getAddresses,
    getCityes,
} from "@/app/[locale]/account/api/api";
import Icon from "@/components/UI/icon/icon";
import { formatPhoneNumber } from "@/utls";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { addAddressApi, createAddress, editAddress } from "../api/api";
import EditAddressModal from "../components/ModalReservation/EditAddressModal";
import { AddresItemType, AddressData, CityItemType } from "../types";

export default function Address() {
    const t = useTranslations();
    const { address, setAddres } = useReservationContext();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] =
        useState<AddresItemType | null>(null);

    const [formAddressData, setAddressData] = useState<AddressData>({
        id: 0,
        city: 0,
        address: "",
        house_number: "",
        number_of_apartments: null,
        entrance_number: null,
        floor: null,
        intercom_code: null,
        is_default: true,
        additional_information: "",
        address_contact_persons: [],
    });
    const [isMobile, setIsMobile] = useState(false);
    const [extraContacts, setExtraContacts] = useState<
        { first_name: string; phone: string; contact_person: string }[]
    >([]);
    const [showContactInputs, setShowContactInputs] = useState(false);

    const handleAddContact = () => {
        if (!showContactInputs) {
            setShowContactInputs(true);
            setExtraContacts([
                { first_name: "", phone: "", contact_person: "" },
            ]);
        } else {
            setExtraContacts((prev) => [
                ...prev,
                { first_name: "", phone: "", contact_person: "" },
            ]);
        }
    };

    const handleRemoveContact = (index: number) => {
        const updated = [...extraContacts];
        updated.splice(index, 1);
        setExtraContacts(updated);
    };

    const handleContactChange = (
        index: number,
        field: "first_name" | "phone" | "contact_person",
        value: string
    ) => {
        const updated = [...extraContacts];
        updated[index][field] = value;
        setExtraContacts(updated);
    };

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 769);
        };

        handleResize();
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    useEffect(() => {
        const validContacts = extraContacts.filter(
            (c) => c.first_name || c.phone || c.contact_person
        );

        setAddressData((prev) => ({
            ...prev,
            address_contact_persons: validContacts.map((contact) => ({
                ...contact,
                phone: contact.phone.replace(/\D/g, ""),
            })),
        }));
    }, [extraContacts]);

    const addresses = useQuery({
        queryKey: ["addresses"],
        queryFn: () => getAddresses(),
        select: (data) => data.data,
    });

    const cityes = useQuery({
        queryKey: ["list-address"],
        queryFn: () => getCityes(),
        select: (data) => data.data,
    });

    const validateAddressData = (data: AddressData) => {
        if (!data.city || data.city < 0) return false;
        if (!data.address || data.address.trim() === "") return false;
        if (!data.house_number || data.house_number.trim() === "") return false;
        return true;
    };

    const addNewAddressMutation = useMutation({
        mutationFn: createAddress,
        onSuccess: async (newAddress) => {
            const addressId = newAddress.data.id;

            await addresses.refetch();
            setAddres(addressId); // если тебе нужно обновление состояния

            addAddressId.mutate(addressId); // передаём id напрямую

            // Сброс формы
            setAddressData({
                id: 0,
                city: 0,
                address: "",
                house_number: "",
                number_of_apartments: null,
                entrance_number: null,
                floor: null,
                intercom_code: null,
                is_default: true,
                additional_information: "",
                address_contact_persons: [],
            });
            setExtraContacts([
                { first_name: "", phone: "", contact_person: "" },
            ]);
        },
        onError: (error) => {
            if (error instanceof AxiosError) {
                console.error(
                    "Ошибка добавления адреса:",
                    error.response?.data || error.message
                );
            } else {
                console.error("Неизвестная ошибка:", error);
            }
        },
    });

    const updateAddressMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: AddressData }) =>
            editAddress(id, data),
        onSuccess: () => {
            addresses.refetch();
            setIsEditModalOpen(false);
        },
        onError: (error) => {
            console.error("Ошибка обновления адреса:", error);
        },
    });

    const addAddressId = useMutation({
        mutationFn: (addressId: number) =>
            addAddressApi({
                address: addressId,
            }),
        onSuccess: () => {
            console.log("Адрес успешно привязан к бронированию");
        },
        onError: (error) => {
            console.error("Ошибка при привязке адреса:", error);
        },
    });

    const deleteAddressMutation = useMutation({
        mutationFn: deleteAddress,
        onSuccess: () => {
            addresses.refetch(); // Обновляет список адресов после удаления
        },
        onError: (error) => {
            console.error("Ошибка при удалении адреса:", error);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAddressData(formAddressData)) {
            console.error("Некорректные данные формы:", formAddressData);
            return;
        }

        addNewAddressMutation.mutate(formAddressData);

        setExtraContacts([]);
        setShowContactInputs(false);
    };

    const handleEdit = (item: AddresItemType) => {
        setSelectedAddress(item);
        setIsEditModalOpen(true);
    };

    const handleDeleteAddress = (id: number) => {
        deleteAddressMutation.mutate(id);
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value }: { name: string; value: string } = e.target;

        setAddressData((prev) => ({
            ...prev,
            [name]: name === "city" ? Number(value) : value,
        }));
    };

    return (
        <div className="flex flex-col gap-4 mb-[100px] w-full max-w-full overflow-hidden">
            <div className="flex flex-col pt-[43px] pb-[33px] gap-3">
                <p className="text-sm font-[#1B1C1F]">{t("step3")}</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("whereDoYouNeedService")}
                </h2>
            </div>

            {selectedAddress && (
                <EditAddressModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    addressData={{
                        ...selectedAddress,
                        city: selectedAddress.city?.id || 0,
                        house_number: String(selectedAddress.house_number),
                    }}
                    onUpdate={(updatedData) =>
                        updateAddressMutation.mutate({
                            id: updatedData.id,
                            data: updatedData,
                        })
                    }
                    cityes={cityes.data?.results || []}
                />
            )}

            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                {addresses?.data?.results.length > 0 && (
                    <div>
                        <div className="flex flex-col gap-2">
                            <h2 className="text-[#000000] font-medium text-xl">
                                {t("selectFromAdded")}
                            </h2>
                            <p className="text-[#767E8C] font-base font-normal">
                                {t("canYouProvideAdditional")}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 mobile:grid-cols-1 tablet:grid-cols-1 gap-4 py-8 border-b border-[#E0E5ED] mb-[1rem]">
                            {addresses?.data?.results.map(
                                (item: AddresItemType) => (
                                    <div
                                        className="flex flex-row justify-between bg-white rounded-xl p-4 gap-[6px] border border-[#ECECEC relative"
                                        key={item.id}
                                    >
                                        <div className="flex justify-start items-start">
                                            <input
                                                checked={item.id === address}
                                                onChange={() => {
                                                    setAddres(item.id);
                                                    addAddressId.mutate(
                                                        item.id
                                                    );
                                                }}
                                                className="w-5 h-5"
                                                type="radio"
                                            />
                                        </div>

                                        <div className="flex-1 flex flex-col gap-2">
                                            <h2 className="text-base font-medium text-[#17183B] leading-6">
                                                {t("citySmall")}
                                                {item.city.name}
                                            </h2>
                                            <h2 className="text-base font-medium text-[#17183B] leading-6">
                                                {t("street")}
                                                {item.address}
                                            </h2>
                                            <h2 className="text-base font-normal leading-6 gap-2 flex flex-row">
                                                {item.number_of_apartments && (
                                                    <span>
                                                        {t("apartment")} №
                                                        {
                                                            item.number_of_apartments
                                                        }
                                                        ,
                                                    </span>
                                                )}
                                                <span>
                                                    {t("houseSmall")} №
                                                    {item.house_number}
                                                </span>
                                            </h2>
                                            <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                                <span className="font-normal flex">
                                                    <p>
                                                        {t("contactPerson")} -{" "}
                                                    </p>
                                                    {item.address_contact_persons &&
                                                    item.address_contact_persons
                                                        .length > 0 ? (
                                                        <ul className="list-none ml-2">
                                                            {item.address_contact_persons.map(
                                                                (
                                                                    person,
                                                                    idx
                                                                ) => (
                                                                    <li
                                                                        key={
                                                                            idx
                                                                        }
                                                                    >
                                                                        {
                                                                            person.contact_person
                                                                        }
                                                                        ,{" "}
                                                                        {
                                                                            <span className="font-medium">
                                                                                {
                                                                                    person.first_name
                                                                                }
                                                                            </span>
                                                                        }
                                                                    </li>
                                                                )
                                                            )}
                                                        </ul>
                                                    ) : (
                                                        <span className="ml-1 text-gray-500">
                                                            не указано
                                                        </span>
                                                    )}
                                                </span>
                                            </h2>
                                            <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                                <span className="font-normal flex">
                                                    <p>{t("phoneNumber")} - </p>
                                                    {item.address_contact_persons &&
                                                    item.address_contact_persons
                                                        .length > 0 ? (
                                                        <ul className="list-none ml-2">
                                                            {item.address_contact_persons.map(
                                                                (
                                                                    person,
                                                                    idx
                                                                ) => (
                                                                    <li
                                                                        key={
                                                                            idx
                                                                        }
                                                                        className="font-medium"
                                                                    >
                                                                        {formatPhoneNumber(
                                                                            person.phone
                                                                        )}
                                                                    </li>
                                                                )
                                                            )}
                                                        </ul>
                                                    ) : (
                                                        <span className="ml-1 text-gray-500">
                                                            не указано
                                                        </span>
                                                    )}
                                                </span>
                                            </h2>
                                        </div>
                                        <div className="flex flex-row gap-1 items-start absolute right-[1rem]">
                                            <button
                                                onClick={() => handleEdit(item)}
                                            >
                                                <Icon
                                                    icon="/edite_icon.svg"
                                                    width={24}
                                                    height={24}
                                                />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDeleteAddress(item.id)
                                                }
                                            >
                                                <Icon
                                                    icon="/delete_icon.svg"
                                                    width={24}
                                                    height={24}
                                                />
                                            </button>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                )}
                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-3">
                        {/* 1. Заголовок + подпись */}
                        <div className="flex flex-col gap-2 mb-3">
                            <h2 className="text-[#000000] font-medium text-xl">
                                {t("addAnotherAddress")}
                            </h2>
                            <p className="text-[#767E8C] font-base font-normal">
                                {t("canYouProvideAdditional")}
                            </p>
                        </div>

                        {/* 2. Ряд полей: город + адрес */}
                        <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
                            <div
                                className="flex flex-col gap-2 city"
                                style={{ width: isMobile ? "100%" : "200px" }}
                            >
                                <label className="text-sm font-normal min-h-[1.25rem]">
                                    {t("city")}
                                </label>
                                <select
                                    className="bg-[#FFFFFF] h-[57px] border border-[#E0E5ED] py-[15px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                                    name="city"
                                    onChange={handleChange}
                                    value={formAddressData.city}
                                >
                                    <option value="0">{t("selectCity")}</option>
                                    {cityes.data?.results.map(
                                        (city: CityItemType) => (
                                            <option
                                                key={city.id}
                                                value={city.id}
                                            >
                                                {city.name}
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="flex flex-col flex-1 gap-2">
                                <label className="text-sm font-normal min-h-[1.25rem]">
                                    {t("address")}
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formAddressData.address}
                                    onChange={handleChange}
                                    className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                    placeholder={t("address")}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-row justify-between flex-wrap gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("houseNumber")}{" "}
                            </label>
                            <input
                                type="text"
                                name="house_number"
                                onChange={handleChange}
                                value={formAddressData.house_number}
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
                                onChange={handleChange}
                                value={
                                    formAddressData.number_of_apartments || ""
                                }
                                name="number_of_apartments"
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
                                value={formAddressData.entrance_number || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("entranceNumber")}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("floor")}
                            </label>
                            <input
                                name="floor"
                                type="number"
                                min="0"
                                value={formAddressData.floor || ""}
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
                                name={"intercom_code"}
                                value={formAddressData.intercom_code || ""}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("intercomode")}
                            />
                        </div>
                    </div>

                    <div className="relative pb-6 border-b border-[#E0E5ED] z-1">
                        <div className="flex flex-col gap-2 mb-5">
                            <h3 className="text-[#000000] font-medium text-xl">
                                {t("contactPerson")}
                            </h3>
                            <p className="text-[#767E8C] font-base font-normal">
                                {t("canYouProvideAdditional")}
                            </p>
                        </div>
                        {showContactInputs &&
                            extraContacts.map((contact, index) => (
                                <div
                                    key={index}
                                    className="flex flex-row flex-wrap justify-between gap-3 mb-4"
                                >
                                    <div className="flex flex-col gap-2 flex-1">
                                        <label className="text-sm font-normal">
                                            {t("name")}
                                        </label>
                                        <input
                                            placeholder={t("name")}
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
                                            value={
                                                contact.phone.startsWith("+996")
                                                    ? formatPhoneNumber(
                                                          contact.phone
                                                      )
                                                    : formatPhoneNumber(
                                                          `+996${contact.phone}`
                                                      )
                                            }
                                            onChange={(e) => {
                                                const input = e.target.value;

                                                let newValue = input;
                                                if (!input.startsWith("+996")) {
                                                    newValue =
                                                        "+996" +
                                                        input
                                                            .replace(/\D/g, "")
                                                            .slice(0, 6);
                                                }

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
                                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] pr-[40px] px-[18px] w-full"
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
                                                className="text-red-500 hover:text-red-700 transition"
                                            >
                                                <Image
                                                    src="/delete-red.svg"
                                                    alt="delete"
                                                    width={20}
                                                    height={20}
                                                />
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
                            +
                            {extraContacts.length === 0
                                ? t("linkContactPerson")
                                : t("addContactPerson")}
                        </button>
                    </div>

                    <div className="flex flex-row flex-wrap justify-between gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <div className="flex flex-col gap-2">
                                <h2 className="text-[#000000] font-medium text-xl">
                                    {t("additionalInformation")}
                                </h2>
                            </div>
                            <p className="text-[#767E8C] font-base font-normal">
                                {t("canYouProvideAdditional")}
                            </p>
                            <textarea
                                name="additional_information"
                                value={formAddressData.additional_information}
                                onChange={(e) => handleChange(e)}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] resize-none"
                                placeholder={t("includeNote")}
                                rows={4}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="bg-blue-500 text-white rounded-lg py-2 px-4"
                    >
                        {t("addNewAddress")}
                    </button>
                </form>
            </div>
        </div>
    );
}
