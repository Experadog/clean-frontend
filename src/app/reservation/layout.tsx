"use client";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { getReservation } from "./api/api";
import Icon from "@/components/UI/icon/icon";
import ModalOrder from "./components/ModalOrder/ModalOrder";

export default function ReservationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [reservationId, setReservationId] = useState<number | undefined>();
  useEffect(() => {
    if (reservationId) {
      setReservationId(Number(localStorage.getItem("reservationId")));
    }
  }, [reservationId]);
  const [stars] = useState([1, 2, 3, 4, 5]);
  const [isVisible, setIsVisible] = useState(false);

  const { data } = useQuery({
    queryKey: ["reservation-id"],
    queryFn: () => getReservation(),
    select: (data) => data.data,
  });

  useEffect(() => {
    setIsVisible(data?.status === "new_appeal");
  }, [data?.status]);

  console.log(isVisible, data);

  return (
    <>
      <div className="container mx-auto">
        <div className="flex flex-col">
          <div className="flex flex-row justify-between gap-[24px]">
            <div className="w-3/4 ">{children}</div>
            <div className="bg-sky-700 rounded-[16px] w-1/4 p-6 mt-[155px]">
              <h2 className="text-xl text-[#000000] font-medium">
                Детали Бронирования
              </h2>
              <div className="py-[27px]">
                {data?.isLoading ? null : (
                  <div className="flex flex-row gap-2">
                    <div className="flex border-2 border-[#C9C9C9] rounded-[100px]"></div>

                    <div className="flex flex-col">
                      <h4 className="text-lg text-[#1C1C1C]"></h4>
                      <span className="flex flex-row  items-center">
                        {stars.map((star) => {
                          return (
                            <Icon
                              key={star}
                              icon={"/star_feedback_in.svg"}
                              width={24}
                              height={24}
                            />
                          );
                        })}
                        <p className="px-2 text-base font-normal text-gray-500">
                          {"(0 отзывов)"}
                        </p>
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <div className="border-y p-6">
                <p className="text-[#767E8C] text-sm font-medium">Услуга:</p>
                <div></div>
              </div>
              <div className="border-b py-6">
                <div className="flex flex-row justify-between items-center gap-6">
                  <div className="flex flex-row items-center pb-3 gap-1">
                    <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
                    <p className="text-[#767E8C] font-medium text-sm">
                      Дата Услуги
                    </p>
                  </div>
                  <p className="text-[#000000] text-base">
                    {data?.date_time_of_cleaning}
                  </p>
                </div>
                <div className="flex flex-row justify-between items-center gap-6">
                  <div className="flex flex-row items-center pb-3 gap-1">
                    <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
                    <p className="text-[#767E8C] font-medium text-sm">
                      Время уборки
                    </p>
                  </div>
                  <p className="text-[#000000] text-base">5 часов</p>
                </div>
                <div className="flex flex-row justify-between items-center gap-6">
                  <div className="flex flex-row items-center pb-3 gap-1">
                    <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
                    <p className="text-[#767E8C] font-medium text-sm">
                      Регулярность
                    </p>
                  </div>
                  <p className="text-[#000000] text-base font-normal leading-[21px]">
                    {data?.regularity}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ModalOrder
        isVisible={isVisible}
        setIsVisible={setIsVisible}
      ></ModalOrder>
    </>
  );
}
