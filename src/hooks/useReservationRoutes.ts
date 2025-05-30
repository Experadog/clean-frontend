import { usePathname, useRouter } from "@/i18n/routing";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { changeRoute } from "@/app/[locale]/reservation/api/api";
import { useReservationContext } from "@/Context/ReservationContext";

export function useReservationRoutes() {
    const {
        type_of_room,
        regularity,
        date_time_of_cleaning,
        servicesData,
        address,
        payment,
        agreement,
        acceptance,
        additionally,
        setIsOrderPending
    } = useReservationContext();

    const [routes, setRoutes] = useState([
        {
            link: {
                name_ru: "Услуги",
                name_ky: "Кызматтар",
                name_en: "Services",
            },
            state: "service",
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
        // {
        //   link: {
        //     name_ru: "Оплаты",
        //     name_ky: "Төлөмдөр",
        //     name_en: "Payment",
        //   },
        //   state: "payment",
        //   status: false,
        // },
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

    const { mutate } = useMutation({
        mutationKey: ["route-move"],
        mutationFn: () => changeRoute(),
        onSuccess: (data) => {
            router.push(`/reservation/${data?.data.state}/`);
            queryClient.invalidateQueries({ queryKey: ["reservationId"] });
        },
    });

    const isRouteComplete = useMemo(() => {
        switch (pathname) {
            case "/reservation/service":
                return (
                    !!type_of_room &&
                    !!regularity &&
                    !!date_time_of_cleaning &&
                    !servicesData.some(
                        (service) => !service.area || !service.serviceId
                    )
                );

            case "/reservation/address":
                return !!address;

            case "/reservation/additionally":
                return !!payment && !!agreement && !!acceptance;

            default:
                return false;
        }
    }, [
        pathname,
        type_of_room,
        regularity,
        date_time_of_cleaning,
        servicesData,
        address,
        payment,
        agreement,
        acceptance,
        additionally,
    ]);

    const handleNext = () => {
        if (pathname === "/reservation/additionally") {
            setIsOrderPending(true);
        }
    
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
