import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import Image from "next/image";
import { PaymentEnum, RegularityEnums } from "@/app/types";

type ServicesType = {
  cleaning_area: number;
  service_name: string;
  id: number;
  price: number;
  unit: string;
};

type ReservationType = {
  reservation: {
    company: {
      logo: string;
      name: string;
      unit: string;
    };
    reservation_services: ServicesType[];
    date_time_of_cleaning: string;
    regularity: RegularityEnums;
    payment_method: PaymentEnum;
    address: {
      address: string;
      house_number: number;
      number_of_apartments: string;
      city: {
        name: string;
      };
    };
  };
};

export default function DetailReservation({ reservation }: ReservationType) {
  const [stars] = useState([1, 2, 3, 4, 5]);

  return (
    <div className="bg-[#F3F6FB] rounded-[16px]  p-6">
      <div>
        <h2 className="text-xl text-[#000000] font-medium">
          Детали Бронирования
        </h2>
        <div className="py-[27px]">
          <div className="flex flex-row gap-2">
            <div className="flex border-2 border-[#C9C9C9] h-16 w-16 rounded-[100px]">
              <Image
                src={reservation?.company.logo}
                width={64}
                height={64}
                alt="logo"
                className="border rounded-[100px] w-16 h-16"
              />
            </div>

            <div className="flex flex-col">
              <h4 className="text-lg text-[#1C1C1C]">
                {reservation.company?.name}
              </h4>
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
        </div>
      </div>

      <div className="border-y py-6">
        <p className="text-[#767E8C] text-sm font-medium">Услуга:</p>
        <div className="flex flex-col gap-5 mt-[18px]">
          {reservation.reservation_services.map((item) => {
            return (
              <div className="flex flex-col" key={item.id}>
                <span className="flex flex-row justify-between">
                  <p
                    key={item.id}
                    className="text-base font-normal text-[#1B1C1F]"
                  >
                    {item.service_name}
                  </p>
                  <p
                    key={item.id}
                    className="text-sm font-normal text-[#767E8C]"
                  >
                    4 дня
                  </p>
                </span>
                <span className="flex flex-row justify-between">
                  <p className="text-[#1B1C1F] text-base font-bold">
                    {item.price}
                  </p>
                  <p className="text-[#1B1C1F] text-base font-bold">
                    {item.cleaning_area} {item.unit}
                  </p>
                  <p className="text-[#1B1C1F] text-base font-bold">
                    {item.price}
                  </p>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="border-b py-6">
        <div className="flex flex-row justify-between items-center gap-6">
          <div className="flex flex-row items-center pb-3 gap-1">
            <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
            <p className="text-[#767E8C] font-medium text-sm">Дата Услуги</p>
          </div>
          <p className="text-[#000000] text-base">
            {reservation?.date_time_of_cleaning}
          </p>
        </div>
        <div className="flex flex-row justify-between items-center gap-6">
          <div className="flex flex-row items-center pb-3 gap-1">
            <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
            <p className="text-[#767E8C] font-medium text-sm">Время уборки</p>
          </div>
          <p className="text-[#000000] text-base">5 часов</p>
        </div>
        <div className="flex flex-row justify-between items-center gap-6">
          <div className="flex flex-row items-center pb-3 gap-1">
            <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
            <p className="text-[#767E8C] font-medium text-sm">Регулярность</p>
          </div>
          <p className="text-[#000000] text-base font-normal leading-[21px]">
            {reservation?.regularity}
          </p>
        </div>
      </div>
      <div className="flex flex-row justify-between items-center gap-6 py-6">
        <div className="flex flex-row items-center pb-3 gap-1">
          <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
          <p className="text-[#767E8C] font-medium text-sm">Способ оплаты</p>
        </div>
        <p className="text-[#000000] text-base font-normal leading-[21px]">
          {reservation?.payment_method}
        </p>
      </div>
      <div className="flex flex-row justify-between items-center gap-6 py-6">
        <div className="flex flex-row items-center pb-3 gap-1">
          <Icon icon={"/calendar_icon.svg"} width={24} height={24} />
          <p className="text-[#767E8C] font-medium text-sm">Адрес</p>
        </div>
        <div className="text-[#000000] text-base font-normal leading-[21px]">
          <span>
            <p>
              {reservation?.address?.city.name}, {reservation?.address?.address}
            </p>
            <p>дом:{reservation?.address?.house_number}</p>
            <p>кв{reservation?.address?.number_of_apartments}</p>
          </span>
        </div>
      </div>
      <div className="flex  flex-row border-y py-5">
        <form className="flex flex-row gap-3">
          <input className="flex w-[70%] border rounded-[10px] py-[12px] px-[18px] border-[#E0E5ED]"></input>
          <button className="bg-black-100 flex-1 py-[15px] px-[23px] rounded-[100px] text-white">
            Применить
          </button>
        </form>
      </div>
      <div className="flex flex-row justify-between mt-5 items-center">
        <h3 className="text-[#000000] text-2xl leading-9 font-bold">
          К оплате
        </h3>
        <p className="text-[#000000] text-xl leading-5 font-semibold">4134</p>
      </div>
    </div>
  );
}
