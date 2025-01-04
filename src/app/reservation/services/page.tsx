"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { api } from "@/app/axios";
import { RegularityEnums } from "@/app/types";
import { changeStateServiceApi, createReservationServiceApi } from "../api/api";
import { CategoryType } from "@/app/company-list/types";
import {
    ReservationServiceData,
    RoomType,
    ServiceType,
    StateService,
} from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { getCategories, getServices } from "@/api";
import Icon from "@/components/UI/icon/icon";
import { convertToISO } from "@/utls";
import CalendarIcon from "@/app/icons/CalendarIcon";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ru } from "date-fns/locale"; // Импортируем русскую локализацию

export default function Services() {
    const {
        type_of_room,
        setTypeRoom,
        regularity,
        setRegularity,
        date_time_of_cleaning,
        setDate_time_of_cleaning,
        setArea,
        area,
        setService,
        serviceId,
    } = useReservationContext();

    const [categoryId, setCategory] = useState<number | null>(null);
    const AREAS = [40, 50, 60, 70, 80, 90, 100, 110, 120];
    const TIMES = [
        "09:00",
        "09:15",
        "09:30",
        "09:45",
        "10:00",
        "10:15",
        "10:30",
        "10:45",
        "11:00",
        "11:15",
        "11:30",
        "11:45",
        "12:00",
        "12:15",
        "12:30",
        "12:45",
        "13:00",
        "13:15",
        "13:30",
        "13:45",
        "14:00",
        "14:15",
        "14:30",
        "14:45",
        "15:00",
        "15:15",
        "15:30",
        "15:45",
        "16:00",
        "16:15",
        "16:30",
        "16:45",
        "17:00",
        "17:15",
        "17:30",
        "17:45",
        "18:00",
    ];

    const [time, setTime] = useState<string>();
    const [dateCleaning, setDateCleaning] = useState<string>();
    const [open, setOpen] = useState(false); // Контролируем состояние открытия календаря

    const queryClient = useQueryClient();

    const roomTypes = useQuery({
        queryKey: ["rooms-types"],
        queryFn: () => api.get("/directories/typs-of-rooms/"),
        select: (data) => data.data,
    });

    const categories = useQuery({
        queryKey: ["categories"],
        queryFn: () => getCategories(Number(localStorage.getItem("companyId"))),
        select: (data) => data.data,
    });

    const services = useQuery({
        queryKey: ["services"],
        queryFn: () => getServices(Number(categoryId)),
        select: (data) => data.data,
    });

    const { mutate } = useMutation({
        mutationKey: ["state-service"],
        mutationFn: () =>
            changeStateServiceApi({
                type_of_room: type_of_room,
                regularity: regularity,
                date_time_of_cleaning: date_time_of_cleaning,
            } as unknown as StateService),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reservation-id"],
            });
        },
    });

    const onChangeDate = (date: Date | null) => {
        if (date) {
            const formattedDate = date.toISOString().split("T")[0]; // Пример: 2024-05-12
            console.log(formattedDate); // Логируем значение
            setDateCleaning(formattedDate); // Обновляем состояние
        }
    };

    const onChangeTime = (e: React.ChangeEvent<HTMLSelectElement>) => {
        console.log(e.target.value);
        setTime(e.target.value);
    };

    useEffect(() => {
        if (dateCleaning && time) {
            console.log(dateCleaning + " " + time);
            const dateData = convertToISO(dateCleaning, time);
            console.log(dateData);
            setDate_time_of_cleaning(convertToISO(dateCleaning, time));
        }
    }, [dateCleaning, time]);

    const createReservationService = useMutation({
        mutationKey: ["create-service"],
        mutationFn: () =>
            createReservationServiceApi({
                service: serviceId,
                cleaning_area: area,
            } as ReservationServiceData),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reservation-id"],
            });
        },
    });

    useEffect(() => {
        if (type_of_room || regularity || date_time_of_cleaning) {
            mutate();
        }
    }, [date_time_of_cleaning, mutate, regularity, type_of_room]);

    useEffect(() => {
        if (area && serviceId) {
            createReservationService.mutate();
        }
    }, [area, serviceId]);

    const onGetCategory = async (id: number) => {
        await setCategory(id);
        await queryClient.invalidateQueries({
            queryKey: ["services"],
        });
    };

    const onChangeRegularity = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRegularity(e.target.value);
    };

    return (
        <div className="flex flex-col gap-6 w-full pb-28">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">
                    Шаг 1. Выберите сведения об услуге.
                </p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    Детали вашего бронирования
                </h2>
            </div>
            <div className="bg-sky-700 rounded-[16px] p-[32px] mobile:p-4">
                <form className="flex flex-col gap-5">
                    <div className="flex flex-row tablet:flex-col gap-6 flex-1">
                        <div className="flex flex-col flex-1 w-[70%] tablet:w-full">
                            <label className="flex mb-2 text-sm font-normal text-[#1B1C1F]">
                                Дата и время уборки
                            </label>
                            <div className="flex gap-6 ">
                                <div className="relative w-full">
                                    <div className="flex items-center w-full bg-white border rounded-[10px] px-[18px] py-[14px]">
                                        <DatePicker
                                            selected={
                                                dateCleaning
                                                    ? new Date(dateCleaning)
                                                    : null
                                            } // Преобразуем строку в Date
                                            onChange={(date) => {
                                                onChangeDate(date);
                                                setOpen(false);
                                            }}
                                            dateFormat="dd MMM yyyy"
                                            placeholderText="Дата"
                                            className="flex-1 bg-transparent focus:outline-none text-[#000000]"
                                            onCalendarOpen={() => setOpen(true)}
                                            onCalendarClose={() => setOpen(false)} 
                                            open={open}
                                            locale={ru}
                                        />
                                        <div
                                            className="ml-2 cursor-pointer"
                                            onClick={() =>
                                                setOpen(
                                                    (prevState) => !prevState
                                                )
                                            }
                                        >
                                            <CalendarIcon />
                                        </div>
                                    </div>
                                </div>

                                <select
                                    value={time}
                                    onChange={onChangeTime}
                                    className="bg-white border flex-1 h-[50px] border-[#E0E5ED] rounded-[10px] px-[18px] py-[14px] mr-2"
                                >
                                    <option value="">Время</option>
                                    {TIMES.map((timeItem) => (
                                        <option key={timeItem} value={timeItem}>
                                            {timeItem}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex flex-col flex-1 w-full">
                            <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                                Регулярность
                            </label>
                            <div className="flex gap-6 flex-1">
                                <select
                                    onChange={onChangeRegularity}
                                    className="bg-white border flex-1 h-[50px] border-[#E0E5ED] rounded-[10px] px-[18px] py-[14px] mr-2"
                                >
                                    <option value={"one_time_cleaning"}>
                                        {RegularityEnums.one_time_cleaning}
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <h4 className="text-[#1B1C1F] text-sm font-normal">
                            Тип помещения
                        </h4>

                        <div className="grid grid-cols-5 tablet:grid-cols-3 mobile:grid-cols-2 pt-3 gap-2">
                            {roomTypes.data?.results.map((room: RoomType) => {
                                return (
                                    <div
                                        onClick={() =>
                                            setTypeRoom(Number(room.id))
                                        }
                                        className={`flex flex-1 justify-center cursor-pointer ${
                                            room.id === type_of_room
                                                ? "bg-[#E9F4FE] border border-[#0162DD]"
                                                : "bg-white border"
                                        } rounded-[100px] border border-[#E0E5ED] py-4 px-[42px]`}
                                        key={room.id}
                                    >
                                        {room.name_ru}
                                    </div>
                                );
                            })}

                            <input
                                type="text"
                                className="bg-white border text-base text-[#767E8C] rounded-[10px] px-[18px] py-[14px] w-full"
                                placeholder="Другое"
                                required
                                onChange={(e) =>
                                    setDate_time_of_cleaning(e.target.value)
                                }
                            />
                        </div>
                    </div>
                </form>
            </div>

            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <form className="flex flex-col gap-5">
                    {type_of_room ? (
                        <div className="flex flex-row gap-6 border-b">
                            <div className="w-full">
                                <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                                    Выберите категорию
                                </label>
                                <div
                                    className="flex flex-row gap-6  mb-8 mt-3 snap-x"
                                    style={{
                                        overflow: "auto",
                                        width: "100%",
                                        scrollbarWidth: "none",
                                        msOverflowStyle: "none",
                                    }}
                                >
                                    {categories?.data?.results.map(
                                        (category: CategoryType) => {
                                            return (
                                                <div
                                                    onClick={() =>
                                                        onGetCategory(
                                                            category.id
                                                        )
                                                    }
                                                    key={category.id}
                                                    className={`${
                                                        category.id ===
                                                        categoryId
                                                            ? "bg-[#E9F4FE] border border-[#0162DD]"
                                                            : "bg-white border border-white"
                                                    }   cursor-pointer rounded-[7px]  w-1/6 tablet:w-[20%] mobile:w-[180px] flex flex-col justify-center gap-3 items-center px-9 py-6`}
                                                >
                                                    <Icon
                                                        icon={category.icon}
                                                        width={44}
                                                        height={44}
                                                        style="h-11 w-11"
                                                    />
                                                    <h4 className="text-[#000000] font-medium text-center">
                                                        {category.name_ru}
                                                    </h4>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : null}

                    <div className="flex flex-col w-full">
                        {categoryId ? (
                            <>
                                <h4 className="text-[#1B1C1F] text-sm font-normal">
                                    Какую уборку вы хотите?
                                </h4>

                                <div
                                    style={{
                                        overflow: "auto",
                                        width: "100%",
                                        scrollbarWidth: "none",
                                        msOverflowStyle: "none",
                                    }}
                                    className="flex flex-row  mt-4 gap-2 snap-x"
                                >
                                    {services?.data.results.map(
                                        (service: ServiceType) => {
                                            return (
                                                <div
                                                    onClick={() =>
                                                        setService(service.id)
                                                    }
                                                    key={service.id}
                                                    className={`${
                                                        serviceId === service.id
                                                            ? "border border-[#0162DD]"
                                                            : "bg-[#FFFFFF] border border-white"
                                                    } cursor-pointer w-1/5 tablet:w-[20%] mobile:w-[121px] rounded-[7px] flex flex-col justify-center items-center px-8 py-3`}
                                                >
                                                    <Icon
                                                        icon={service.icon}
                                                        width={44}
                                                        height={44}
                                                    />

                                                    <h4 className="text-[#000000] font-medium text-center py-3">
                                                        {service.service}
                                                    </h4>
                                                    <p className="text-xs font-semibold text-[#000000] border-t border-[#ABABAB] py-3">
                                                        {service.price}/
                                                        {service.unit}
                                                    </p>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            </>
                        ) : null}
                    </div>
                    {serviceId ? (
                        <div className="flex flex-col">
                            <h4 className="text-[#1B1C1F] text-sm font-normal">
                                Вы можете выбрать или указать точный площадь для
                                уборки
                            </h4>

                            <div className="flex flex-row tablet:flex-wrap mobile:flex-wrap  pt-3 gap-2">
                                {AREAS.map((item) => {
                                    console.log(item === area);
                                    return (
                                        <div
                                            onClick={() => setArea(item)}
                                            className={`flex w-[8%] tablet:w-[15%] mobile:w-[30%] h-[50px] justify-center text-[#767E8C] cursor-pointer py-[14px] px-4 ${
                                                item === area
                                                    ? "bg-[#E9F4FE] border border-[#0162DD]"
                                                    : "bg-white border"
                                            } rounded-[10px] border border-[#E0E5ED]`}
                                            key={item}
                                        >
                                            {item}
                                        </div>
                                    );
                                })}
                                <input
                                    type="text"
                                    className="bg-white w-0 h-[50px] flex-1 border text-base text-[#767E8C] rounded-[10px] px-4 py-[15,5]"
                                    placeholder="Другое"
                                    required
                                    value={area?.toString()}
                                    onChange={(e) =>
                                        setArea(Number(e.target.value))
                                    }
                                />
                            </div>
                        </div>
                    ) : null}
                </form>
            </div>
        </div>
    );
}
