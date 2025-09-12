"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import { useReservationRoutes } from "@/hooks/useReservationRoutes";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { deleteReservationServiceApi, getReservation } from "../api/api";
import DetailReservation from "../components/DetailReservation/DetailReservation";
import Header from "../components/Header/Header";
import NextStepButton from "../components/Header/NextStepButton";
import RouteList from "../components/Header/RouteList";
import ModalOrder from "../components/ModalOrder/ModalOrder";
import ModalReservation from "../components/ModalReservation/ModalReservation";

export default function ReservationLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const {
        setTypeRoom,
        setRegularity,
        setDate_time_of_cleaning,
        setServicesData,
        setSelectedContact,
        setPayment,
        setAcceptance,
        setAgreement,
        setAddres,
        setAdditionally,
        setAdditionalInformation,
        reservationModalVisible,
        setReservationModal,
        setTotalCleaningAreaPrice,
        isDeletingService,
        setIsDeletingService,
        isOrderPending,
        setIsOrderPending,
    } = useReservationContext();

    const [isVisible, setIsVisible] = useState(false);
    const { handleNext, isRouteComplete, routes, pathname } =
        useReservationRoutes();
    const prevStatus = useRef<string | null>(null);
    const isFirstRender = useRef(true);
    const t = useTranslations()

    const reservationId = Cookies.get("reservationId");

    const { data, refetch } = useQuery({
        queryKey: ["reservation", reservationId],
        queryFn: getReservation,
        enabled: !!reservationId,
        refetchOnWindowFocus: true,
        select: (res) => res?.data || null,
        refetchInterval: 5000,
        staleTime: 0,
    });

    console.log("🔥 Данные брони:", data);
    console.log("stat", isOrderPending);
    useEffect(() => {
        if (!data?.status) return;

        console.log(
            "🔄 Статус изменился:",
            prevStatus.current,
            "➡",
            data.status
        );

        if (
            !isFirstRender.current &&
            prevStatus.current !== data.status &&
            data.status === "new_appeal"
        ) {
            setIsVisible(true);
            setIsOrderPending(false);
        }

        prevStatus.current = data.status;
        isFirstRender.current = false;
    }, [data?.status]);

    useEffect(() => {
        if (data?.state !== "service" || isDeletingService) return;

        if (data?.reservation_services?.length) {
            console.log("⏳ Начинаем удаление услуг...");
            setIsDeletingService(true); // Флаг, что идет удаление

            const deleteServices = async () => {
                try {
                    // Отфильтровываем только те услуги, у которых есть ID (исключаем возможные баги с пустыми значениями)
                    const servicesToDelete = data.reservation_services.filter(
                        (service: { id: number }) => service.id
                    );

                    await Promise.all(
                        servicesToDelete.map((service: { id: number }) =>
                            deleteReservationServiceApi(
                                data.id,
                                service.id
                            ).then(() =>
                                console.log(
                                    `✅ Удалена услуга ID: ${service.id}`
                                )
                            )
                        )
                    );

                    console.log("🔄 Все услуги удалены, очищаем UI");
                    setServicesData([]); // Очищаем UI после завершения удаления
                    setTypeRoom(null); // Сбрасываем выбранный тип помещения
                } catch (error) {
                    console.error("🚨 Ошибка при удалении услуг:", error);
                } finally {
                    setIsDeletingService(false); // Сбрасываем флаг после завершения
                    refetch(); // Перезапрашиваем данные после удаления
                }
            };

            deleteServices();
        } else {
            console.log("ℹ Нет услуг для удаления.");
            setServicesData([]); // Очищаем UI, если нет услуг
            setTypeRoom(null);
        }
    }, [data?.state]);

    // 🔹 Обновляем контекст при загрузке данных
    useEffect(() => {
        if (!data?.id) return;

        setServicesData(data?.reservation_services || []);
        setTypeRoom(data?.type_of_room || null);
        setRegularity(data?.regularity || "one_time_cleaning");
        setDate_time_of_cleaning(data?.date_time_of_cleaning || null);
        setSelectedContact(data?.contact_person?.id || null);
        setPayment(data?.payment_method || null);
        setAcceptance(data?.acceptance ?? false);
        setAgreement(data?.agreement ?? false);
        setAddres(data?.address?.id || null);
        setAdditionally(data?.additionally || []);
        setAdditionalInformation(data?.additional_information || "");
    }, [data?.id]);

    // 🔹 Пересчитываем итоговую стоимость
    useEffect(() => {
        if (!data?.reservation_services) return;

        const newTotal = data.reservation_services.reduce(
            (
                sum: number,
                serviceItem: { cleaning_area?: number; price?: number }
            ) => {
                if (!serviceItem.cleaning_area || !serviceItem.price)
                    return sum;
                return sum + serviceItem.cleaning_area * serviceItem.price;
            },
            0
        );

        setTotalCleaningAreaPrice(newTotal);
    }, [data?.reservation_services]);

    return (
        <>
            <Header
                setReservationModal={setReservationModal}
                reservationModalVisible={reservationModalVisible}
            />
            <div className="container mx-auto hidden tablet:flex mobile:flex">
                <RouteList
                    routes={routes}
                    pathname={pathname}
                    isCompact
                    refetchReservation={refetch}
                />
            </div>
            <div className="container mx-auto">
                <div className="flex flex-col mb-4">
                    <div className="flex flex-row justify-between gap-[24px]">
                        <div className="w-2/3 flex tablet:w-full mobile:w-full">
                            {children}
                        </div>
                        <div className="flex flex-col w-1/3 tablet:hidden mobile:hidden mt-[154px]">
                            <DetailReservation reservation={data} />
                        </div>
                    </div>
                </div>
                <div className="hidden w-full tablet:flex mobile:flex py-4 bg-[#FFFFFF] fixed left-0 bottom-0 z-10 px-4">
                    <NextStepButton
                        isRouteComplete={isRouteComplete}
                        handleNext={handleNext}
                        variant="mobile"
                        pathname={pathname}
                    />
                </div>
            </div>
            <ModalReservation isVisible={reservationModalVisible} />
            <ModalOrder
                dateTimeOfCleaning={data?.date_time_of_cleaning}
                isVisible={isVisible}
                setIsVisible={setIsVisible}
            />

            {isOrderPending && !isVisible && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-90">
                    <div className="text-xl font-medium text-center text-[#0162DD] animate-pulse">
                        {t('yourOrderIsPending')}
                    </div>
                </div>
            )}
        </>
    );
}
