"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { changeRoute, getReservation } from "./api/api";
import ModalOrder from "./components/ModalOrder/ModalOrder";
import DetailReservation from "./components/DetailReservation/DetailReservation";
import ReservationRoute, {
    RouteItemType,
} from "@/components/Header/ReservationRoute";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import Icon from "@/components/UI/icon/icon";
import ModalReservation from "./components/ModalReservation/ModalReservation";
import Header from "./components/Header/Header";

export default function ReservationLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const {
        type_of_room,
        date_time_of_cleaning,
        selectedContact,
        servicesData,
        address,
        payment,
        agreement,
        acceptance,
        additionally,
        regularity,
        reservationModalVisible,
        setReservationModal,
    } = useReservationContext();
    const pathName = usePathname();
    const router = useRouter();
    const t = useTranslations();

    const isDisaledRoute = () => {
        const currentRoute = pathName;

        switch (currentRoute) {
            case "/reservation/services":
                const hasIncompleteServices = servicesData.some(
                    (service) =>
                        service.area === null ||
                        service.area === undefined ||
                        !service.serviceId
                );
                return (
                    !type_of_room || !date_time_of_cleaning || !regularity ||
                    hasIncompleteServices
                );

            case "/reservation/contact":
                return !selectedContact;

            case "/reservation/address":
                return !address;

            case "/reservation/payment":
                return !payment || !agreement || !acceptance;

            case "/reservation/additionally":
                return !additionally.length;

            default:
                return true;
        }
    };

    const isRoute = pathName.includes("additionally");

    const [routes, setRoutes] = useState<RouteItemType[]>([
        {
            link: {
                name_ru: "Услуги",
                name_ky: "Кызматтар",
                name_en: "Services",
            },
            state: "services",
            status: false,
        },
        {
            link: {
                name_ru: "Контактные",
                name_ky: "Байланыш",
                name_en: "Contact",
            },
            state: "contact",
            status: false,
        },
        {
            link: {
                name_ru: "Адрес",
                name_ky: "Дарек",
                name_en: "Address",
            },
            state: "address",
            status: false,
        },
        {
            link: {
                name_ru: "Оплаты",
                name_ky: "Төлөмдөр",
                name_en: "Payment",
            },
            state: "payment",
            status: false,
        },
        {
            link: {
                name_ru: "Дополнительно",
                name_ky: "Кошумча",
                name_en: "Additionally",
            },
            state: "additionally",
            status: false,
        },
    ]);
    
    const [isVisible, setIsVisible] = useState(false);

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["reservation-id"],
        queryFn: () => getReservation(),
        select: (data) => data.data,
    });

    useEffect(() => {
        setIsVisible(data?.status === "new_appeal");
    }, [data?.status]);

    const { mutate } = useMutation({
        mutationKey: ["route-move"],
        mutationFn: () => changeRoute(),
        onSuccess: (data) => {
            router.push(`/reservation/${data?.data.state}/`);
            queryClient.invalidateQueries({
                queryKey: ["reservation-id"],
            });
        },
        onError: (e) => {
            console.log(e);
        },
    });

    const idDisabled = isDisaledRoute();

    const [currentIndex, setCurrentIndex] = useState(0);

    const handleNext = () => {
        setRoutes((prevRoutes) =>
            prevRoutes.map((route, index) =>
                index === currentIndex ? { ...route, status: true } : route
            )
        );
        if (currentIndex < routes.length - 1) {
            setCurrentIndex((prevIndex) => prevIndex + 1);
        }
        mutate();
    };

    if (isLoading) return null;

    return (
        <>
            <Header
                setReservationModal={setReservationModal}
                reservationModalVisible={reservationModalVisible}
            />
            <div className="container mx-auto hidden tablet:flex mobile:flex ">
                <ReservationRoute routes={routes} />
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
                    <button
                        disabled={idDisabled}
                        onClick={() => handleNext()}
                        className={`w-full flex ${
                            isRoute ? " bg-[#0162DD]" : "bg-[#4F4F4F]"
                        }  text-white flex flex-row items-center justify-center rounded-[188px] py-[19px] text-base font-medium hover:cursor-pointer`}
                    >
                        <span>{isRoute ? t('design') : t('next')}</span>
                        <Icon
                            icon="/arrow_right_white_icon.svg"
                            width={24}
                            height={24}
                        />
                    </button>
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
