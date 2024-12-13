"use client";
import React from "react";
import DetailReservation from "../DetailReservation/DetailReservation";
import { useQuery } from "@tanstack/react-query";
import { getReservation } from "../../api/api";

type Type = {
  isVisible: boolean;
};
export default function ModalReservation({ isVisible }: Type) {
  const { data } = useQuery({
    queryKey: ["reservation-id"],
    queryFn: () => getReservation(),
    select: (data) => data.data,
  });

  console.log(isVisible);

  if (!isVisible) return null;
  return (
    <div className="absolute top-16 bg-black-100 h-full z-20  w-full hidden tablet:flex mobile:flex">
      <DetailReservation reservation={data} />
    </div>
  );
}
