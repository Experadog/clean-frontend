import React from "react";
import { useReservationRoutes } from "@/hooks/useReservationRoutes";
import RouteList from "./RouteList";
import NextStepButton from "./NextStepButton";

export default function HeaderRoutes() {
    const { routes, isRouteComplete, handleNext, pathname } =
        useReservationRoutes();

    console.log("isRouteComplete:", isRouteComplete);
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
