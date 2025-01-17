"use client";
import { deleteAddress, getAddresses, getCityes } from "@/app/[locale]/account/api/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { addAddressApi, createAddress } from "../api/api";
import { AddresItemType, AddressData, CityItemType } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import Icon from "@/components/UI/icon/icon";

export default function Address() {
    const { address, setAddres } = useReservationContext();

    const [formAddressData, setAddressData] = useState<AddressData>({
        city: 0,
        address: "",
        house_number: 0,
        number_of_apartments: 0,
        entrance_number: 0,
        floor: "",
        intercom_code: "",
        is_default: true,
        additional_information: "",
    });
    console.log(formAddressData);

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

    const validateAddressData = (data: {
        city: number;
        address: string;
        house_number: number;
        number_of_apartments?: number;
        entrance_number?: number;
        floor?: string;
        intercom_code?: string;
        is_default?: boolean;
        additional_information?: string;
    }) => {
        if (!data.city || data.city <= 0) return false; // Город обязателен
        if (!data.address || data.address.trim() === "") return false; // Адрес обязателен
        if (!data.house_number || data.house_number <= 0) return false; // Номер дома обязателен

        return true; // Данные валидны
    };

    const { mutate } = useMutation({
        mutationKey: ["post-contact"],
        mutationFn: () => createAddress(formAddressData),
        onError: (error) => {
            console.error("Ошибка создания адреса:", error);
        },
    });

    const addAddressId = useMutation({
        mutationKey: ["add-address"],
        mutationFn: () =>
            addAddressApi({
                address: address,
            }),
    });

    const deleteAddressMutation = useMutation({
        mutationKey: ["delete-address"],
        mutationFn: (id: number) => deleteAddress(id),
        onSuccess: () => {
            addresses.refetch(); // Обновляет список адресов после удаления
        },
        onError: (error) => {
            console.error("Ошибка при удалении адреса:", error);
        },
    });

    const onAddressAdd = (value: number) => {
        setAddres(value);
        addAddressId.mutate();
    };

    useEffect(() => {
        if (validateAddressData(formAddressData)) {
            mutate();
        }
    }, [formAddressData]);

    const handleDeleteAddress = (id: number) => {
        deleteAddressMutation.mutate(id);
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value }: { name: string; value: string } = e.target;

        setAddressData((prev) => ({
            ...prev,
            [name]:
                name === "city" || name === "house_number"
                    ? Number(value)
                    : value,
        }));
    };

    return (
        <div className="flex flex-col gap-6 mb-[100px]">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">Шаг 3. Добавьте адрес</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    Где вам нужно обслуживание?
                </h2>
            </div>
            {addresses?.data?.results.length > 0 ? (
                <div>
                    <div className="flex flex-col gap-2">
                        <h2 className="text-[#000000] font-medium text-xl">
                            Выбрать из добавленных
                        </h2>
                        <p className="text-[#767E8C] font-base font-normal">
                            Можете дать дополнитеотные контактные данные кто
                            будет принимать работу
                        </p>
                    </div>
                    <div className="grid grid-cols-2 mobile:grid-cols-1 gap-6 mt-6 py-8">
                        {addresses?.data?.results.map(
                            (item: AddresItemType) => {
                                return (
                                    <div
                                        className="flex flex-row  justify-between bg-white rounded-xl p-4 gap-[6px] border border-[#ECECEC]"
                                        key={item.id}
                                    >
                                        <div className="flex justify-start items-start mt-2">
                                            <input
                                                checked={item.id === address}
                                                onChange={() =>
                                                    onAddressAdd(item.id)
                                                }
                                                className="w-5 h-5"
                                                type="radio"
                                            />
                                        </div>

                                        <div className="flex-1 flex flex-col gap-2">
                                            <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                                {item.city.name}
                                            </h2>
                                            <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                                {item.address}
                                            </h2>
                                            <h2 className="text-base font-nornal leading-6 gap-2 flex flex-row">
                                                <span className="font-normal">
                                                    {item.number_of_apartments}
                                                </span>
                                                <span>{item.house_number}</span>
                                            </h2>
                                            <h2 className="text-base font-semibold text-[#17183B] leading-6">
                                                <span className="font-normal">
                                                    Контактное лицо -{" "}
                                                </span>
                                            </h2>
                                        </div>
                                        <div className="flex flex-row gap-1 items-start">
                                            <button>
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
                                );
                            }
                        )}
                    </div>
                </div>
            ) : null}

            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <form className="flex flex-col gap-5">
                    <div className="flex flex-row justify-start gap-3">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-normal">Город</label>
                            <select
                                className="bg-[#FFFFFF] h-[50px] border border-[#E0E5ED] py-[16px] px-[18px] text-base text-[#767E8C] rounded-[10px]"
                                name="city"
                                onChange={handleChange}
                            >
                                {cityes.data?.results.map(
                                    (city: CityItemType) => {
                                        return (
                                            <option
                                                key={city.id}
                                                value={city.id}
                                            >
                                                {city.name}
                                            </option>
                                        );
                                    }
                                )}
                            </select>
                        </div>
                        <div className="flex flex-col flex-1 gap-2">
                            <label className="text-sm font-normal">Адрес</label>
                            <input
                                type="text"
                                name="address"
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
                                type="number"
                                name="house_number"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="Номер дома"
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                Номер Кв
                            </label>
                            <input
                                type="number"
                                onChange={handleChange}
                                name="number_of_apartments"
                                required
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="Номер кв"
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
                                name="entrance_number"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="Номер подъезда"
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">Этаж</label>
                            <input
                                name="floor"
                                type="number"
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="Этаж"
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <label className="text-sm font-normal">
                                Код домофона
                            </label>
                            <input
                                type="number"
                                name={"intercom_code"}
                                onChange={handleChange}
                                className="bg-[#FFFFFF] border border-[#E0E5ED] rounded-[10px] py-[15.5px] px-[18px]"
                                placeholder="Код домофона"
                            />
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
