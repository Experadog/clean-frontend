import { usePathname, useRouter } from "@/i18n/routing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { changeRoute } from "@/app/[locale]/reservation/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { getUserApi } from "@/app/[locale]/account/api/api";

export function useReservationRoutes() {
    const {
        type_of_room,
        regularity,
        date_time_of_cleaning,
        servicesData,
        selectedContact,
        address,
        payment,
        agreement,
        acceptance,
        additionally,
    } = useReservationContext();

    const [routes, setRoutes] = useState([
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

    const [currentIndex, setCurrentIndex] = useState(0);
    const pathname = usePathname();
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data } = useQuery({
        queryKey: ["user-me"],
        queryFn: () => getUserApi(),
        select: (data) => data.data,
    });

    const { mutate } = useMutation({
        mutationKey: ["route-move"],
        mutationFn: () => changeRoute(),
        onSuccess: (data) => {
            router.push(`/reservation/${data?.data.state}/`);
            queryClient.invalidateQueries({ queryKey: ["reservation-id"] });
        },
    });

    const isRouteComplete = useMemo(() => {
        switch (pathname) {
            case "/reservation/services":
                return (
                    type_of_room &&
                    regularity &&
                    date_time_of_cleaning &&
                    !servicesData.some(
                        (service) => !service.area || !service.serviceId
                    )
                );

            case "/reservation/contact":
                return selectedContact || data?.first_name;

            case "/reservation/address":
                return !!address;

            case "/reservation/payment":
                return payment && agreement && acceptance;

            case "/reservation/additionally":
                return additionally.length > 0 || additionally.length === 0;

            default:
                return false;
        }
    }, [
        pathname,
        type_of_room,
        regularity,
        date_time_of_cleaning,
        servicesData,
        selectedContact,
        address,
        payment,
        agreement,
        acceptance,
        additionally,
        data?.first_name,
    ]);

    const handleNext = () => {
        setRoutes((prevRoutes) =>
            prevRoutes.map((route, index) =>
                index === currentIndex ? { ...route, status: true } : route
            )
        );

        if (currentIndex < routes.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        }

        mutate();
    };

    return {
        routes,
        isRouteComplete,
        currentIndex,
        setRoutes,
        handleNext,
        pathname,
    };
}
