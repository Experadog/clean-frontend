"use client";
import React, { useEffect } from "react";
import DetailReservation from "../DetailReservation/DetailReservation";
import { useQuery } from "@tanstack/react-query";
import { getReservation } from "../../api/api";

type Type = {
    isVisible: boolean;
};
export default function ModalReservation({ isVisible }: Type) {
    const { data } = useQuery({
        queryKey: ["reservationId"],
        queryFn: () => getReservation(),
        select: (data) => data.data,
    });

    useEffect(() => {
      if (isVisible) {
          document.body.style.overflow = "hidden";
      } else {
          document.body.style.overflow = "";
      }

      return () => {
          document.body.style.overflow = "";
      };
  }, [isVisible]);

    if (!isVisible) return null;
    return (
        <div className="fixed inset-0 top-16 bg-white z-20 w-full h-[calc(100%-4rem)] overflow-y-auto tablet:flex mobile:flex hidden modal-slide-down">
            <DetailReservation reservation={data} />
        </div>
    );
}
