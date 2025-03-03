"use client";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import { getReservation } from "./api/api";
import ModalOrder from "./components/ModalOrder/ModalOrder";
import DetailReservation from "./components/DetailReservation/DetailReservation";
import { useReservationContext } from "@/Context/ReservationContext";
import ModalReservation from "./components/ModalReservation/ModalReservation";
import Header from "./components/Header/Header";
import { useReservationRoutes } from "@/hooks/useReservationRoutes";
import RouteList from "./components/Header/RouteList";
import NextStepButton from "./components/Header/NextStepButton";
import Cookies from "js-cookie";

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
  } = useReservationContext();

  const [isVisible, setIsVisible] = useState(false);
  const { handleNext, isRouteComplete, routes, pathname } =
    useReservationRoutes();
  const prevStatus = useRef<string | null>(null);
  const isFirstRender = useRef(true);
  
  const reservationId = Cookies.get("reservationId");
  if (reservationId) {
    console.error("Ошибка: `reservationId` не записан в Cookies!");
  }
  sessionStorage.setItem("reservationId", reservationId as string);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["reservationId", reservationId],
    queryFn: getReservation,
    select: (response) => response?.data || null,
    staleTime: 1000 * 60 * 5,
    enabled: !!reservationId, // Запрос выполняется только если есть reservationId
    retry: false, // Отключаем автоматические повторы запроса
  });

  console.log("data: ", data);

  useEffect(() => {
    if (!data?.status) return;

    console.log("Статус изменился:", prevStatus.current, "➡", data.status);

    if (
      !isFirstRender.current &&
      prevStatus.current &&
      prevStatus.current !== data.status
    ) {
      setIsVisible(true);
    }

    prevStatus.current = data.status; // Обновляем предыдущее значение
    isFirstRender.current = false; // После первого рендера сбрасываем флаг
  }, [data?.status]);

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

  if (isLoading) return null;

  if (!reservationId) {
    return <p>Ошибка: отсутствует идентификатор бронирования.</p>;
  }

  if (isLoading) {
    return <p>Загрузка...</p>;
  }

  if (error) {
    return <p>Ошибка при загрузке бронирования: {error.message}</p>;
  }

  return (
    <>
      <Header
        setReservationModal={setReservationModal}
        reservationModalVisible={reservationModalVisible}
      />
      <div className="container mx-auto hidden tablet:flex mobile:flex ">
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
            <div className="flex flex-col w-1/3 tablet:hidden mobile:hidden mt-[155px]">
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
    </>
  );
}
