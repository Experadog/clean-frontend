"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { api } from "@/app/axios";
import {
    changeStateServiceApi,
    createReservationServiceApi,
    updateReservationServiceApi,
} from "../api/api";
import { ReservationServiceData, StateService } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { getCategories, getServices } from "@/api";
import { convertToISO } from "@/utls";
import AreaSelector from "../components/Services/AreaSelector";
import DateDetails from "../components/Services/DateDetails";
import RoomTypeSelector from "../components/Services/RoomTypeSelector";
import CategorySelector from "../components/Services/CategorySelector";
import ServiceSelector from "../components/Services/ServicesSelector";
import AddButtonIcon from "@/app/icons/AddButtonIcon";

export default function Services() {
    const {
        type_of_room,
        setTypeRoom,
        regularity,
        setRegularity,
        date_time_of_cleaning,
        setDate_time_of_cleaning,
        servicesData,
        setServicesData,
    } = useReservationContext();

    const [dateCleaning, setDateCleaning] = useState<string>();
    const [time, setTime] = useState<string>();

    const queryClient = useQueryClient();

    // Запросы данных
    const roomTypes = useQuery({
        queryKey: ["rooms-types"],
        queryFn: () =>
            api.get("/directories/typs-of-rooms/").then((res) => res.data),
    });

    const categories = useQuery({
        queryKey: ["categories"],
        queryFn: () => getCategories(Number(localStorage.getItem("companyId"))),
        select: (data) => data.data,
    });

    // Мутации
    const createReservationService = useMutation({
        mutationFn: (data: ReservationServiceData) =>
            createReservationServiceApi(data),
        onSuccess: (data, variables) => {
            setServicesData((prev) =>
                prev.map((service) =>
                    service.serviceId === variables.service
                        ? { ...service, id: data.data.id }
                        : service
                )
            );
            queryClient.invalidateQueries({ queryKey: ["reservation-id"] });
        },
    });

    const updateReservationService = useMutation({
        mutationFn: ({
            reservationId,
            serviceId,
            data,
        }: {
            reservationId: string;
            serviceId: number;
            data: Partial<ReservationServiceData>;
        }) => updateReservationServiceApi(reservationId, serviceId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reservation-id"] });
        },
    });

    const { mutate: changeState } = useMutation({
        mutationKey: ["state-service"],
        mutationFn: () =>
            changeStateServiceApi({
                type_of_room,
                regularity,
                date_time_of_cleaning: date_time_of_cleaning
                    ? new Date(date_time_of_cleaning)
                    : null,
            } as StateService),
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

    // Триггер изменения состояния услуги
    useEffect(() => {
        if (type_of_room || regularity || date_time_of_cleaning) {
            changeState();
        }
    }, [type_of_room, regularity, date_time_of_cleaning, changeState]);

    // Создание или обновление услуги
    useEffect(() => {
        servicesData.forEach((service) => {
            if (service.serviceId && service.area) {
                if (service.id) {
                    updateReservationService.mutate({
                        reservationId: localStorage.getItem("reservationId")!,
                        serviceId: service.id,
                        data: { cleaning_area: service.area },
                    });
                } else {
                    createReservationService.mutate({
                        service: service.serviceId,
                        cleaning_area: service.area,
                    });
                }
            }
        });
    }, [servicesData]);

    useEffect(() => {
        if (type_of_room && servicesData.length === 0) {
            setServicesData([
                {
                    id: null,
                    categoryId: null,
                    serviceId: null,
                    area: 0,
                    services: [],
                },
            ]);
        }
    }, [type_of_room]);

    console.log(servicesData);

    const addNewService = () => {
        if (!type_of_room) {
            alert("Сначала выберите тип помещения!");
            return;
        }

        setServicesData((prev) => [
            ...prev,
            {
                id: null,
                categoryId: null,
                serviceId: null,
                area: 0,
                services: [],
            },
        ]);
    };

    const updateServiceCategory = async (index: number, categoryId: number) => {
        const services = await getServices(categoryId).then(
            (res) => res.data.results
        );

        setServicesData((prev) =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, categoryId, serviceId: null, services }
                    : item
            )
        );

        // Лог после обновления состояния
        setTimeout(() => {
            console.log("Обновленное servicesData:", servicesData);
        }, 0);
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

            {servicesData.map((service, index) => (
                <div key={index} className="bg-sky-700 rounded-[16px] p-[32px]">
                    <form className="flex flex-col gap-5">
                        {type_of_room && (
                            <div className="flex flex-row gap-6 border-b">
                                <div className="w-full">
                                    <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                                        Выберите категорию
                                    </label>
                                    {categories?.data?.results?.length > 0 ? (
                                        <CategorySelector
                                            categories={
                                                categories?.data?.results || []
                                            }
                                            selectedCategoryId={
                                                service.categoryId
                                            }
                                            onSelectCategory={(id) =>
                                                updateServiceCategory(index, id)
                                            }
                                        />
                                    ) : (
                                        <p>Загрузка категорий...</p>
                                    )}
                                </div>
                            </div>
                        )}
                        {service.services && (
                            <ServiceSelector
                                services={service.services}
                                selectedServiceId={service.serviceId}
                                onSelectService={(id) =>
                                    setServicesData((prev) =>
                                        prev.map((item, i) =>
                                            i === index
                                                ? { ...item, serviceId: id }
                                                : item
                                        )
                                    )
                                }
                            />
                        )}
                        {service.serviceId && (
                            <div className="flex flex-col">
                                <h4 className="text-[#1B1C1F] text-sm font-normal">
                                    Вы можете выбрать или указать точную площадь
                                    для уборки
                                </h4>
                                <AreaSelector
                                    area={service.area}
                                    setArea={(val) =>
                                        setServicesData((prev) =>
                                            prev.map((item, i) =>
                                                i === index
                                                    ? {
                                                          ...item,
                                                          area: val ?? 0,
                                                      }
                                                    : item
                                            )
                                        )
                                    }
                                />
                            </div>
                        )}
                    </form>
                </div>
            ))}

            <button
                type="button"
                className="mt-4 p-4 bg-sky-700 text-[#1B1C1F] rounded-md flex items-center gap-2 justify-center"
                onClick={addNewService}
            >
                <AddButtonIcon />
                <span>Добавить новую услугу</span>
            </button>
        </div>
    );
}
