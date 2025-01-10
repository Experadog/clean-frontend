"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { api } from "@/app/axios";
import { changeStateServiceApi, createReservationServiceApi } from "../api/api";
import { ReservationServiceData, StateService } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { getCategories, getServices } from "@/api";
import { convertToISO } from "@/utls";
import AreaSelector from "../components/Services/AreaSelector";
import DateDetails from "../components/Services/DateDetails";
import RoomTypeSelector from "../components/Services/RoomTypeSelector";
import CategorySelector from "../components/Services/CategorySelector";
import ServiceSelector from "../components/Services/ServicesSelector";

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
    const [time, setTime] = useState<string>();
    const [dateCleaning, setDateCleaning] = useState<string>();

    const queryClient = useQueryClient();

    // Запрос типов комнат
    const roomTypes = useQuery({
        queryKey: ["rooms-types"],
        queryFn: () =>
            api.get("/directories/typs-of-rooms/").then((res) => res.data),
    });

    // Запрос категорий
    const categories = useQuery({
        queryKey: ["categories"],
        queryFn: () => getCategories(Number(localStorage.getItem("companyId"))),
        select: (data) => data.data,
    });

    // Запрос услуг (обновляется при изменении categoryId)
    const services = useQuery({
        queryKey: ["services", categoryId],
        queryFn: () => {
            if (!categoryId) return Promise.resolve([]);
            return getServices(categoryId).then((res) => res.data);
        },
        enabled: !!categoryId, // Запрос выполняется только если categoryId установлен
    });

    // Мутация изменения состояния услуги
    const { mutate } = useMutation({
        mutationKey: ["state-service"],
        mutationFn: () =>
            changeStateServiceApi({
                type_of_room,
                regularity,
                date_time_of_cleaning: date_time_of_cleaning
                    ? new Date(date_time_of_cleaning) // Преобразование в Date
                    : null,
            } as unknown as StateService),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reservation-id"],
            });
        },
    });

    // Установка даты и времени уборки
    useEffect(() => {
        if (dateCleaning && time) {
            const dateData = convertToISO(dateCleaning, time);
            setDate_time_of_cleaning(dateData);
        }
    }, [dateCleaning, time]);

    // Мутация создания услуги
    const createReservationService = useMutation({
        mutationKey: ["create-service"],
        mutationFn: () =>
            createReservationServiceApi({
                service: serviceId,
                cleaning_area: area,
            } as ReservationServiceData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reservation-id"] });
        },
    });

    // Триггер мутации при изменении данных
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

    // Обработчик выбора категории
    const onGetCategory = async (id: number) => {
        setCategory(id);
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
                    <DateDetails
                        dateCleaning={dateCleaning}
                        setDateCleaning={setDateCleaning}
                        time={time}
                        setTime={setTime}
                        regularity={regularity || ""}
                        setRegularity={setRegularity}
                        setDateTime={setDate_time_of_cleaning}
                    />
                    <RoomTypeSelector
                        roomTypes={roomTypes.data?.results || []}
                        selectedRoomType={type_of_room}
                        setTypeRoom={setTypeRoom}
                    />
                </form>
            </div>

            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <form className="flex flex-col gap-5">
                    {type_of_room && (
                        <div className="flex flex-row gap-6 border-b">
                            <div className="w-full">
                                <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                                    Выберите категорию
                                </label>
                                <CategorySelector
                                    categories={categories?.data?.results || []}
                                    selectedCategoryId={categoryId}
                                    onSelectCategory={onGetCategory}
                                />
                            </div>
                        </div>
                    )}
                    <ServiceSelector
                        services={
                            Array.isArray(services.data?.results)
                                ? services.data.results
                                : []
                        }
                        selectedServiceId={serviceId}
                        onSelectService={setService}
                    />
                    {serviceId && (
                        <div className="flex flex-col">
                            <h4 className="text-[#1B1C1F] text-sm font-normal">
                                Вы можете выбрать или указать точную площадь для
                                уборки
                            </h4>
                            <AreaSelector
                                area={area}
                                setArea={(val) => setArea(val ?? 0)}
                            />
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}
