"use client";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { getReservation } from "./api/api";
import ModalOrder from "./components/ModalOrder/ModalOrder";
import DetailReservation from "./components/DetailReservation/DetailReservation";

export default function ReservationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isVisible, setIsVisible] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["reservation-id"],
    queryFn: () => getReservation(),
    select: (data) => data.data,
  });

  useEffect(() => {
    setIsVisible(data?.status === "new_appeal");
  }, [data?.status]);

  if (isLoading) return null;

  return (
    <>
      <div className="container">
        <div className="flex flex-col">
          <div className="flex flex-row justify-between gap-[24px]">
            <div className="w-3/4">{children}</div>
            <div className="flex flex-col justify-start w-2/3  mt-[155px]">
              <DetailReservation reservation={data} />
            </div>
          </div>
        </div>
      </div>
      <ModalOrder isVisible={isVisible} setIsVisible={setIsVisible} />
    </>
  );
}
