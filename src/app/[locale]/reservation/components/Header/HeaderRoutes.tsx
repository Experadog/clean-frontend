import React from "react";
import RouteList from "./RouteList";
import NextStepButton from "./NextStepButton";
import { useReservationRoutes } from "@/hooks/useReservationRoutes";

export default function HeaderRoutes() {
    const { routes, isRouteComplete, handleNext, pathname } =
        useReservationRoutes();

    return (
        <>
            <RouteList routes={routes} pathname={pathname} />
            <NextStepButton
                isRouteComplete={isRouteComplete}
                handleNext={handleNext}
                variant="desktop"
                pathname={pathname}
            />
        </>
    );
}
