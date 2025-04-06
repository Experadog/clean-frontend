"use client";
import {
    deleteAddress,
    getAddresses,
    getCityes,
} from "@/app/[locale]/account/api/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import {
    addAddressApi,
    createAddress,
    editAddress,
    getContactsApi,
} from "../api/api";
import {
    AddresItemType,
    AddressData,
    CityItemType,
    ContactType,
} from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";
import { AxiosError } from "axios";
import EditAddressModal from "../components/ModalReservation/EditAddressModal";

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
        contact_persons: [],
    });
    const [createDropdownOpen, setCreateDropdownOpen] = useState(false); // 👈 Переименуй!
    const [contacts, setContacts] = useState<ContactType[]>([]);
    const [isMobile, setIsMobile] = useState(false);
    const createDropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                createDropdownRef.current &&
                !createDropdownRef.current.contains(event.target as Node)
            ) {
                setCreateDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        getContactsApi().then((res) => {
            setContacts(res.data.results);
        });
    }, []);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 769);
        };

        handleResize(); // Проверка при первом рендере
        window.addEventListener("resize", handleResize); // Добавление обработчика события

        return () => {
            window.removeEventListener("resize", handleResize); // Удаление обработчика
        };
    }, []);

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
        onSuccess: (newAddress) => {
            console.log("Адрес успешно добавлен:", newAddress);
            addresses.refetch();
            setAddres(newAddress.data.id);
        },
        onError: (error: unknown) => {
            // Проверяем, является ли ошибка экземпляром AxiosError
            if (error instanceof AxiosError) {
                if (error.response?.data) {
                    console.error(
                        "Ошибка добавления адреса (response):",
                        error.response.data
                    );
                } else {
                    console.error(
                        "Ошибка добавления адреса (message):",
                        error.message
                    );
                }
            } else {
                console.error("Неизвестная ошибка добавления адреса:", error);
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
        mutationFn: () =>
            addAddressApi({
                address: address,
            }),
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

        console.log("Данные перед отправкой на сервер:", formAddressData);

        addNewAddressMutation.mutate(formAddressData, {
            onSuccess: async (newAddress) => {
                console.log("Адрес успешно добавлен:", newAddress);
                setAddres(newAddress.data.id);
                await addresses.refetch();
                addAddressId.mutate();
            },
            onError: (error: unknown) => {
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

    const toggleContactSelection = (contact: ContactType) => {
        setAddressData((prev) => {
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

    return (
        <div className="flex flex-col gap-6 mb-[100px] w-full max-w-full overflow-hidden">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">{t("step3")}</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("whereDoYouNeedService")}
                </h2>
            </div>
            {addresses?.data?.results.length > 0 && (
                <div className="bg-sky-700 rounded-[16px] p-[32px]">
                    <div className="flex flex-col gap-2">
                        <h2 className="text-[#000000] font-medium text-xl">
                            {t("selectFromAdded")}
                        </h2>
                        <p className="text-[#767E8C] font-base font-normal">
                            {t("canYouProvideAdditional")}
                        </p>
                    </div>
                    <div className="grid sm:grid-cols-2 xs:grid-cols-1 mobile:grid-cols-1 gap-6 mt-6 py-8">
                        {addresses?.data?.results.map(
                            (item: AddresItemType) => (
                                <div
                                    className="flex flex-row justify-between bg-white rounded-xl p-4 gap-[6px] border border-[#ECECEC]"
                                    key={item.id}
                                >
                                    <div className="flex justify-start items-start mt-2">
                                        <input
                                            checked={item.id === address}
                                            onChange={() => {
                                                setAddres(item.id);
                                                addAddressId.mutate();
                                            }}
                                            className="w-5 h-5"
                                            type="radio"
                                        />
                                    </div>

                                    <div className="flex-1 flex flex-col gap-2">
                                        <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                            г.{item.city.name}
                                        </h2>
                                        <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                            ул.{item.address}
                                        </h2>
                                        <h2 className="text-base font-normal leading-6 gap-2 flex flex-row">
                                            {item.number_of_apartments && (
                                                <span>
                                                    кв: №
                                                    {item.number_of_apartments},
                                                </span>
                                            )}
                                            <span>
                                                дом: №{item.house_number}
                                            </span>
                                        </h2>
                                        <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                            <span className="font-normal">
                                                {t("contactPerson")} -
                                                {item.contact_persons &&
                                                item.contact_persons.length >
                                                    0 ? (
                                                    <ul className="list-none ml-4">
                                                        {item.contact_persons.map(
                                                            (person) => (
                                                                <li
                                                                    key={
                                                                        person.id
                                                                    }
                                                                >
                                                                    {
                                                                        person.contact_person
                                                                    }{" "}
                                                                    ,
                                                                    {
                                                                        person.first_name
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
                                    </div>
                                    <div className="flex flex-row gap-1 items-start">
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
                    allContacts={contacts}
                />
            )}

            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    <div className="flex flex-row flex-wrap gap-3 md:flex-nowrap">
                        <div
                            className="flex flex-col gap-2 city"
                            style={{ width: isMobile ? "100%" : "auto" }}
                        >
                            <label className="text-sm font-normal">
                                {t("city")}
                            </label>
                            <select
                                className="bg-[#FFFFFF] h-[57px] border border-[#E0E5ED] py-[15px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                                name="city"
                                onChange={handleChange}
                                value={formAddressData.city}
                            >
                                <option value="0">Выберите город</option>
                                {cityes.data?.results.map(
                                    (city: CityItemType) => (
                                        <option key={city.id} value={city.id}>
                                            {city.name}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                        <div className="flex flex-col flex-1 gap-2">
                            <label className="text-sm font-normal">
                                {t("address")}
                            </label>
                            <input
                                type="text"
                                name="address"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("address")}
                            />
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
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("intercomode")}
                            />
                        </div>
                    </div>
                    <div className="flex flex-row flex-wrap justify-between gap-3">
                        <div className="flex flex-col gap-2 flex-1">
                            <div className="flex flex-col gap-2">
                                <h2 className="text-[#000000] font-medium text-xl">
                                    Дополнительная информация
                                </h2>
                            </div>
                            <label className="text-sm font-normal">
                                Можете дать дополнитеотные контактные данные кто
                                будет принимать работу
                            </label>
                            <textarea
                                name="additional_information"
                                value={formAddressData.additional_information}
                                onChange={(e) => handleChange(e)}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px] resize-none"
                                placeholder="Включите сюда примечания, такие как коды доступа, инструкции по парковке"
                                rows={4}
                            />
                        </div>
                    </div>
                    <div className="relative mb-4">
                        <button
                            type="button"
                            onClick={() =>
                                setCreateDropdownOpen((prev) => !prev)
                            }
                            className="bg-[#DBE8FF] border px-4 py-2 rounded-full text-sm text-[#4182F9]"
                        >
                            + Привязать контактное лицо
                        </button>

                        {createDropdownOpen && (
                            <div
                                className="absolute mt-2 w-full max-w-sm max-h-60 overflow-y-auto bg-white border rounded-lg shadow-lg z-10 p-4"
                                ref={createDropdownRef}
                                style={{ bottom: 0, top: "auto" }}
                            >
                                {contacts.map((contact) => (
                                    <label
                                        key={contact.id}
                                        className="flex items-center gap-2 py-1"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={
                                                formAddressData.contact_persons?.some(
                                                    (c) => c.id === contact.id
                                                ) || false
                                            }
                                            onChange={() =>
                                                toggleContactSelection(contact)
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

                    <button
                        type="submit"
                        className="bg-blue-500 text-white rounded-lg py-2 px-4"
                    >
                        Добавить адрес
                    </button>
                </form>
            </div>
        </div>
    );
}
