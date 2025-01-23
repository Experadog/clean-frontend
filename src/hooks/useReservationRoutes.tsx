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
        { link: "Услуги", state: "services", status: false },
        { link: "Контактные", state: "contact", status: false },
        { link: "Адрес", state: "address", status: false },
        { link: "Оплаты", state: "payment", status: false },
        { link: "Дополнительно", state: "additionally", status: false },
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
