"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { api } from "@/app/axios";
import {
    changeStateServiceApi,
    createReservationServiceApi,
    deleteReservationServiceApi,
    updateReservationServiceApi,
} from "../api/api";
import { ReservationServiceData, StateService } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { getCategories, getServices } from "@/api";
import { convertToISO } from "@/utls";
import { useTranslations } from "next-intl";
import AreaSelector from "../components/Services/AreaSelector";
import DateDetails from "../components/Services/DateDetails";
import RoomTypeSelector from "../components/Services/RoomTypeSelector";
import CategorySelector from "../components/Services/CategorySelector";
import ServiceSelector from "../components/Services/ServicesSelector";
import AddButtonIcon from "@/app/icons/AddButtonIcon";
import DeleteIcon from "../../icons/DeleteIcon";

export default function Services() {
    const t = useTranslations();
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
        queryKey: ["categories", type_of_room], 
        queryFn: () => getCategories(Number(localStorage.getItem("companyId")), type_of_room ?? undefined), 
        select: (data) => {
            return data.data;
        },    });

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

    useEffect(() => {
        if (date_time_of_cleaning) {
            const [datePart, timePart] = date_time_of_cleaning.split("T");
            setDateCleaning(datePart);
            setTime(timePart ? timePart.substring(0, 5) : "00:00");
        } else {
            setDateCleaning(""); // Сброс если нет даты
            setTime(""); // Сброс если нет времени
        }
    }, [date_time_of_cleaning]);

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

    const removeService = async (index: number) => {
        const serviceToRemove = servicesData[index]; // Находим услугу по индексу

        // Проверяем, есть ли у услуги `id`, чтобы определить, создана ли она
        if (serviceToRemove.id) {
            try {
                await deleteReservationServiceApi(
                    localStorage.getItem("reservationId")!,
                    serviceToRemove.id
                );
                console.log(
                    `Service with id ${serviceToRemove.id} successfully deleted.`
                );
            } catch (error) {
                console.error("Error deleting the service:", error);
                alert("Не удалось удалить услугу. Попробуйте снова.");
                return;
            }
        }

        // Удаляем услугу из состояния
        setServicesData((prev) => prev.filter((_, i) => i !== index));
    };

    const updateServiceCategory = async (index: number, categoryId: number) => {
        const services = await getServices(categoryId).then(
            (res) => res.data.results
        );

        setServicesData((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                          ...item,
                          categoryId,
                          serviceId: null,
                          area: 0,
                          services,
                      }
                    : item
            )
        );
    };

    return (
        <div className="flex flex-col gap-6 w-full pb-28">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">{t("step1")}</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("yourReservationDetails")}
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
                <div
                    key={index}
                    className="bg-sky-700 rounded-[16px] p-[32px] relative"
                >
                    <form className="flex flex-col gap-5">
                        {type_of_room && (
                            <div className="flex flex-row gap-6 border-b">
                                <div className="w-full">
                                    <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                                        {t("selectCategory")}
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
                                        <p>{t("loadingCategories")}</p>
                                    )}
                                </div>
                            </div>
                        )}
                        {service.categoryId && service.services && (
                            <ServiceSelector
                                services={service.services}
                                selectedServiceId={service.serviceId}
                                categoryId={service.categoryId}
                                area={service.area}
                                setArea={(val) => {
                                    setServicesData((prev) =>
                                        prev.map((item, i) =>
                                            i === index
                                                ? { ...item, area: val ?? 0 }
                                                : item
                                        )
                                    );
                                }}
                                onSelectService={(id) => {
                                    setServicesData((prev) =>
                                        prev.map((item, i) =>
                                            i === index
                                                ? {
                                                      ...item,
                                                      serviceId: id,
                                                      area: 0,
                                                  }
                                                : item
                                        )
                                    );

                                    // Если услуга уже существует (имеет `id`), обновляем её
                                    if (service.id) {
                                        updateReservationService.mutate({
                                            reservationId:
                                                localStorage.getItem(
                                                    "reservationId"
                                                )!,
                                            serviceId: service.id, // Это правильно
                                            data: {
                                                service: id,
                                                cleaning_area: 0,
                                            }, // Используем "service" вместо "serviceId"
                                        });
                                    } else {
                                        // Если услуги ещё нет, создаём новую
                                        createReservationService.mutate({
                                            service: id,
                                            cleaning_area: 0, // Устанавливаем `area` в 0
                                        });
                                    }
                                }}
                            />
                        )}
                        {service.serviceId && service.categoryId === 1 && (
                            <div className="flex flex-col">
                                <h4 className="text-[#1B1C1F] text-sm font-normal pb-3">
                                    {t("youCanSelectOrSpecify")}
                                </h4>
                                <AreaSelector
                                    isFirstCategory={true}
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
                    {index > 0 && (
                        <button
                            type="button"
                            onClick={() => removeService(index)}
                            className="mt-4 bg-red-500 text-black rounded-md py-2 px-4 w-full flex items-center justify-center hover:bg-red-600 transition duration-300"
                        >
                            <DeleteIcon />
                            Удалить услугу
                        </button>
                    )}
                </div>
            ))}

            <button
                type="button"
                className="mt-4 p-4 bg-sky-700 text-[#1B1C1F] rounded-md flex items-center gap-2 justify-center hover:bg-sky-600 transition duration-300"
                onClick={addNewService}
            >
                <AddButtonIcon />
                <span>{t("addaNewService")}</span>
            </button>
        </div>
    );
}
