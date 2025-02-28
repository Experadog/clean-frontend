import React, { useState } from "react";
import StatusBadge from "./StatusBadge";
import Image from "next/image";
import Pagination from "./Pagination";
import { PeriodKey } from "@/utls";
import { useParams } from "next/navigation";
import { Locale } from "@/i18n/routing";
import ModalInfo from "./ModalInfo";

type ServiceNameType = {
  id: number;
  name_en: string;
  name_ky: string;
  name_ru: string;
};

type ServicesType = {
  cleaning_area: number;
  service: ServiceNameType;
  id: number;
  price: number;
  unit: string;
};

type ReservationItemType = {
  id: number;
  company: {
    name: string;
  };
  reservation_services: ServicesType[];
  date_time_of_cleaning: string;
  regularity: PeriodKey;
  status: string;
};

type TableProps = {
  data: ReservationItemType[];
  activeTab: number;
};

export default function Table({ data, activeTab }: TableProps) {
  const params = useParams();
  const currentLocale = params.locale as Locale;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isVisible, setIsVisible] = useState(false);
  const itemsPerPage = 5;

  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = data?.slice(startIndex, endIndex);

  if (!data || data.length === 0) {
    return <p className="text-center text-gray-500">Загрузка...</p>;
  }

  function formatDateAndTime(isoDate: string) {
    const dayOfWeekNames = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

    const date = new Date(isoDate);

    const formattedDate = `${String(date.getDate()).padStart(2, "0")}.${String(
      date.getMonth() + 1
    ).padStart(2, "0")}.${date.getFullYear()}`;

    const dayOfWeek = dayOfWeekNames[date.getDay()];

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    const timeBlock = `${dayOfWeek}, ${hours}:${minutes} - ${String(
      Number(hours) + 2
    ).padStart(2, "0")}:${minutes}`;

    return { formattedDate, timeBlock };
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow-md">
      {/* Search Bar */}
      <div className="mb-6 max-w-[420px] relative">
        <input
          type="text"
          placeholder="Поиск"
          className="w-full pl-[18px] py-[15px] border rounded-[10px] focus:outline-none bg-[#FAFAFA]"
        />
        <Image
          width={24}
          height={24}
          src={"/account_search_icon.svg"}
          alt={"search_icon"}
          className="absolute right-[13px] top-[15px]"
        />
      </div>
      <div className="space-y-5">
        {/* Header */}
        <div className="bg-[#2F80ED1A] rounded-xl py-5 px-3 text-gray-700 font-medium text-sm gap-3 grid grid-cols-7 items-center overflow-x-auto tablet:grid-cols-4">
          <p className="text-[#000000] tablet:hidden">Номер обр.</p>
          <p className="text-[#000000]">Дата / Время</p>
          <p className="text-[#000000]">Услуга</p>
          <p className="text-[#000000] tablet:hidden">Компания</p>
          <p className="text-[#000000] tablet:hidden">Статус</p>
          <p className="text-[#000000] tablet:hidden">Цена</p>
          <p className="text-[#000000] text-center">Действие</p>
        </div>

        {/* Items */}
        {paginatedData?.map((item) => {
          const { formattedDate, timeBlock } = formatDateAndTime(
            item.date_time_of_cleaning
          );
          const firstService = item.reservation_services[0];
          return (
            <div
              onClick={() => setIsVisible(true)}
              key={item.id}
              className="bg-[#FBFBFB] border border-[#EDEDED] rounded-xl p-3 gap-3 grid grid-cols-7 items-center cursor-pointer hover:shadow-md transition overflow-x-auto tablet:grid-cols-4"
            >
              <div className="flex items-center gap-1 tablet:hidden text-sm">
                <Image
                  src="/chevron-left.svg"
                  alt="chevron-left"
                  width={24}
                  height={24}
                />
                <p>№{item.id}</p>
              </div>

              <div className="flex flex-col items-center">
                <p className="text-sm">{formattedDate}</p>
                <p className="text-sm">{timeBlock}</p>
              </div>

              <div className="flex flex-col gap-[6px]">
                <p className="block text-sm text-[#7D7D7D]">Продолжит... ~3ч</p>
                {firstService && (
                  <p key={item.id} className="block text-sm">
                    {(firstService.service[
                      `name_${currentLocale}`
                    ] as keyof ServiceNameType) ?? firstService.service.name_ru}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1 tablet:hidden">
                <p>{item.company.name}</p>
                <div className="flex items center gap-1">
                  <Image
                    src="/star_feedback_in.svg"
                    alt="star"
                    width={12}
                    height={12}
                  />
                  <p className="text-sm text-[#222222]">4.90 · 0 отзывов</p>
                </div>
              </div>

              <div className="tablet:hidden whitespace-nowrap">
                <StatusBadge status={item.status} />
              </div>
              {firstService ? (
                <div key={item.id} className="font-medium tablet:hidden">
                  <p>
                    {firstService.unit === "m2"
                      ? firstService.price * firstService.cleaning_area
                      : firstService.price}{" "}
                    сом
                  </p>
                </div>
              ) : (
                <div key={item.id} className="font-medium tablet:hidden">
                  <p>0 сом</p>
                </div>
              )}
              <div className="text-center">
                <button className="font-extrabold text-[#757575]">...</button>
              </div>
            </div>
          );
        })}
      </div>
      <Pagination
        totalPages={Math.ceil(data?.length / itemsPerPage)}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        activeTab={activeTab}
      />
      <ModalInfo setIsVisible={setIsVisible} isVisible={isVisible} />
    </div>
  );
}
