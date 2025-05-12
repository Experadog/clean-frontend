"use client";
import { getUserApi } from "@/app/[locale]/account/api/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import {
    addContactPersonApi,
    createContactsApi,
    deleteContactApi,
    getContactsApi,
} from "../api/api";
import Icon from "@/components/UI/icon/icon";
import { ContactType, ContactTypeData } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "next-intl";
import EditContactPopup from "../components/ModalReservation/EditContactModal";
import Cookies from "js-cookie";

export interface Contact {
    id: number;
    first_name: string;
    phone: string;
    contact_person: string;
}

export default function Contacts() {
    const t = useTranslations();
    const queryClient = useQueryClient();
    const [reservationId, setReservationId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);

    useEffect(() => {
        const data = Cookies.get("reservationId");
        setReservationId(data ?? null);
    }, []);

    const [contactData, setContactData] = useState<ContactTypeData>({
        first_name: "",
        phone: "+996",
        contact_person: "",
    });

    const [originalContactData, setOriginalContactData] =
        useState<ContactTypeData>({
            first_name: "",
            phone: "+996",
            contact_person: "",
        });

    const [whatsApp, setWhatsApp] = useState<string | undefined>("");
    const [usePhoneForWhatsApp, setUsePhoneForWhatsApp] = useState(false);

    const { selectedContact, setSelectedContact } = useReservationContext();

    const { data } = useQuery({
        queryKey: ["user-me"],
        queryFn: () => getUserApi(),
        select: (data) => data.data,
    });

    const { data: contacts } = useQuery({
        queryKey: ["contacts"],
        queryFn: () => getContactsApi(),
        select: (data) => data.data,
    });

    // const cleanedContactData = {
    //     ...contactData,
    //     phone: contactData.phone.replace(/\D/g, ""), // удалит все НЕ-цифры
    // };

    const { mutate } = useMutation({
        mutationKey: ["create-contact"],
        mutationFn: () => {
            const cleanedData = {
                ...contactData,
                phone: contactData.phone.replace(/\D/g, ""), // удалит "+"
            };
            return createContactsApi(cleanedData);
        },
        onSuccess: (data) => {
            const newContact = data.data;

            queryClient.setQueryData(
                ["contacts"],
                (oldData: { results: Contact[] }) => {
                    if (!oldData || !oldData.results) {
                        return { results: [newContact] };
                    }
                    return {
                        ...oldData,
                        results: [...oldData.results, newContact],
                    };
                }
            );

            setSelectedContact(newContact.id);
            addContactPerson.mutate({ contact_person: newContact.id });
        },
        onError: (error) => {
            console.error("Ошибка при создании контакта:", error);
        },
    });

    const addContactPerson = useMutation({
        mutationKey: ["add-contact-person"],
        mutationFn: (data: { contact_person: number }) => {
            if (!reservationId) {
                throw new Error("Не удалось определить reservationId.");
            }
            return addContactPersonApi(Number(reservationId), data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reservationId"],
            });
        },
        onError: (error) => {
            console.error("Ошибка при добавлении контакта:", error);
        },
    });

    const deleteContactMutation = useMutation({
        mutationKey: ["delete-contact-person"],
        mutationFn: (id: number) => deleteContactApi(id),
        retry: false, // Отключаем повторный запрос при ошибке
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["contacts"] });
        },
        onError: (error) => {
            console.error("Ошибка при удалении контакта:", error);
        },
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === "phone") {
            // Обновляем только те символы, что идут после "+996"
            if (!value.startsWith("+996")) {
                setContactData((prev) => ({
                    ...prev,
                    phone: "+996", // Возвращаем значение +996, если пользователь пытается удалить его
                }));
            } else {
                setContactData((prev) => ({
                    ...prev,
                    phone: value, // Обновляем только остальную часть
                }));
            }
        } else {
            setContactData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleWhatsAppChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setWhatsApp(e.target.value);
    };

    const handlerContactBlure = () => {
        if (
            contactData.first_name.trim() !==
                originalContactData.first_name.trim() ||
            contactData.phone.trim() !== originalContactData.phone.trim() ||
            contactData.contact_person.trim() !==
                originalContactData.contact_person.trim()
        ) {
            // Если изменились, выполняем запрос
            mutate();
            // Сохраняем новые данные как оригинальные
            setOriginalContactData(contactData);
        }
    };

    const onContactPersonAdd = (value: number) => {
        // Обновляем выбранный контакт
        setSelectedContact(value);

        // Отправляем запрос на сервер для обновления контакта
        addContactPerson.mutate({
            contact_person: value, // передаем новый контакт
        });
    };

    const handleDeleteContact = (id: number) => {
        deleteContactMutation.mutate(id);
    };

    useEffect(() => {
        if (data?.phone) {
            setWhatsApp(data.phone); // Инициализируем номер WhatsApp из данных с сервера
        } else {
            const storedPhone = localStorage.getItem("whatsApp");
            if (storedPhone) {
                setWhatsApp(storedPhone); // Инициализируем номер WhatsApp из localStorage
            }
        }
    }, [data]);

    useEffect(() => {
        if (usePhoneForWhatsApp && data?.phone) {
            setWhatsApp(data.phone); // Устанавливаем номер телефона как WhatsApp, если чекбокс включен
        } else {
            setWhatsApp(""); // Очищаем поле WhatsApp, если чекбокс отключен
        }
    }, [usePhoneForWhatsApp, data?.phone]);

    useEffect(() => {
        if (data) {
            setOriginalContactData({
                first_name: data.first_name || "",
                phone: data.phone || "+996",
                contact_person: "",
            });
        }
    }, [data]);

    const handleCheckboxChange = () => {
        setUsePhoneForWhatsApp((prev) => !prev);
    };

    const handleEditClick = (contact: Contact) => {
        setEditingContact(contact); // Устанавливаем контакт для редактирования
        setIsEditing(true); // Открываем попап
    };

    const handleSaveChanges = () => {
        queryClient.invalidateQueries({ queryKey: ["contacts"] });
    };

    return (
        <div className="flex flex-col gap-6 mb-[100px]">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">{t("step2")}</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("yourContactDetails")}
                </h2>
            </div>
            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <form className="flex flex-col gap-5 pb-8">
                    <div className="flex flex-row justify-between flex-wrap gap-6">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("name")}
                            </label>
                            <input
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("name")}
                                value={data?.first_name}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("phoneNumber")}
                            </label>
                            <input
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("name")}
                                value={data?.phone}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1 relative">
                            <label className="text-sm font-normal">
                                WhatsApp
                            </label>
                            <input
                                onChange={handleWhatsAppChange}
                                onBlur={handlerContactBlure}
                                className="bg-[#FFFFFF] relative border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="+996"
                                value={whatsApp}
                                disabled={usePhoneForWhatsApp} // Блокируем ввод, если включен чекбокс
                            />
                            <div className="flex flex-row gap-[6px] mt-2">
                                <input
                                    type="checkbox"
                                    checked={usePhoneForWhatsApp}
                                    onChange={handleCheckboxChange}
                                />
                                <p className="text-sm text-[#666666] text-normal">
                                    {t("likePhoneNumber")}
                                </p>
                            </div>
                        </div>
                    </div>
                </form>

                <div className="flex flex-col gap-2 pt-8 border-t border-[#D2D2D2]">
                    <h2 className="text-[#000000] font-medium text-xl">
                        {t("selectFromAdded")}
                    </h2>
                    <p className="text-[#767E8C] font-base font-normal pt-[6px]">
                        {t("canYouProvideAdditional")}
                    </p>

                    <div className="grid grid-cols-2 mobile:grid-cols-1 gap-6 mt-6 py-8">
                        {contacts?.results.map((item: ContactType) => (
                            <div
                                className="flex flex-row  justify-between bg-white rounded-xl p-4 gap-[6px] border border-[#ECECEC]"
                                key={item.id}
                            >
                                <div className="flex justify-start items-start mt-2 pr-2">
                                    <input
                                        checked={selectedContact === item.id}
                                        onChange={() =>
                                            onContactPersonAdd(item.id)
                                        }
                                        className="w-5 h-5"
                                        type="radio"
                                    />
                                </div>
                                <div className="flex-1 flex flex-col gap-2">
                                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                        <span className="font-normal">
                                            {t("name")} -{" "}
                                        </span>
                                        {item.first_name}
                                    </h2>
                                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                        <span className="font-normal">
                                            {t("contactPerson")} -{" "}
                                        </span>
                                        {item.contact_person}
                                    </h2>
                                    <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                        <span className="font-normal">
                                            {t("phoneNumber")} -{" "}
                                        </span>
                                        +{item.phone}
                                    </h2>
                                </div>
                                <div className="flex flex-row gap-1 items-start">
                                    <button
                                        onClick={() => handleEditClick(item)}
                                    >
                                        <Icon
                                            icon="/edite_icon.svg"
                                            width={24}
                                            height={24}
                                        />
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleDeleteContact(item.id)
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
                        ))}
                    </div>
                    <EditContactPopup
                        isOpen={isEditing}
                        contact={editingContact}
                        onClose={() => setIsEditing(false)}
                        onSave={handleSaveChanges}
                    />
                </div>
                <div className="flex flex-col gap-2 border-t  border-[#D2D2D2] pt-8">
                    <h2 className="text-[#000000] font-medium text-xl">
                        {t("contactPerson")}
                    </h2>
                    <p className="text-[#767E8C] font-base font-normal pt-[6px]">
                        {t("canYouProvideAdditional")}
                    </p>
                </div>
                <form className="mt-6">
                    <div className="flex flex-row flex-wrap justify-between gap-6">
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("name")}
                            </label>
                            <input
                                name="first_name"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("name")}
                                value={contactData.first_name}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("contactPerson")}
                            </label>
                            <input
                                name="contact_person"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder={t("brotherSister")}
                                value={contactData.contact_person}
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                {t("phoneNumber")}
                            </label>
                            <input
                                name="phone"
                                onChange={handleChange}
                                onBlur={handlerContactBlure}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="+996"
                                value={contactData.phone}
                            />
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
