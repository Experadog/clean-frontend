"use client";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { getReservation } from "./api/api";
import ModalOrder from "./components/ModalOrder/ModalOrder";
import DetailReservation from "./components/DetailReservation/DetailReservation";
import { useReservationContext } from "@/Context/ReservationContext";
import ModalReservation from "./components/ModalReservation/ModalReservation";
import Header from "./components/Header/Header";
import { useReservationRoutes } from "@/hooks/useReservationRoutes";
import RouteList from "./components/Header/RouteList";
import NextStepButton from "./components/Header/NextStepButton";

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

    const { data, isLoading } = useQuery({
        queryKey: ["reservation-id"],
        queryFn: () => getReservation(),
        select: (data) => data.data,
    });

    console.log("data", data);

    useEffect(() => {
        if (data?.status === "new_appeal") {
            // Очистка данных из контекста
            setTypeRoom(null);
            setRegularity("one_time_cleaning");
            setDate_time_of_cleaning(null);
            setServicesData([]);
            setSelectedContact(null);
            setPayment(null);
            setAcceptance(false);
            setAgreement(false);
            setAddres(null);
            setAdditionally([]);
            setAdditionalInformation("");
        }

        setIsVisible(data?.status === "new_appeal");
    }, [data?.status]);

    if (isLoading) return null;

    return (
        <>
            <Header
                setReservationModal={setReservationModal}
                reservationModalVisible={reservationModalVisible}
            />
            <div className="container mx-auto hidden tablet:flex mobile:flex ">
                <RouteList routes={routes} pathname={pathname} isCompact />
            </div>
            <div className="container mx-auto">
                <div className="flex flex-col mb-4">
                    <div className="flex flex-row justify-between gap-[24px]">
                        <div className="w-2/3 flex tablet:w-full mobile:w-full">
                            {children}
                        </div>
                        <div className="flex flex-col  w-1/3 tablet:hidden mobile:hidden  mt-[155px]">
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
                dateTimeOfCleaning={data.date_time_of_cleaning}
                isVisible={isVisible}
                setIsVisible={setIsVisible}
            />
        </>
    );
}
