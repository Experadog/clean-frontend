import { Locale } from "@/i18n/routing";
import { PeriodKey } from "@/utls";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { User } from "./Appeal";
import ModalInfo from "./ModalInfo";
import Pagination from "./Pagination";
import StatusBadge from "./StatusBadge";

export type ServiceNameType = {
  id: number;
  name_en: string;
  name_ky: string;
  name_ru: string;
};

export type ServicesType = {
  cleaning_area: number;
  service: ServiceNameType;
  id: number;
  price: number;
  unit: string;
};

export type ReservationItemType = {
  id: number;
  company: {
    name: string;
    logo: string;
  };
  reservation_services: ServicesType[];
  date_time_of_cleaning: string;
  additional_information: string;
  regularity: PeriodKey;
  status: string;
  type_of_room: number;
};

type TableProps = {
  data: ReservationItemType[];
  activeTab: number;
  user: User;
};

export type ModalInfoProps = {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  data: ReservationItemType | null;
};

export default function Table({ data, activeTab, user }: TableProps) {
  const t = useTranslations();
  const locale = useLocale();
  const params = useParams();
  const currentLocale = params.locale as Locale;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] =
    useState<ReservationItemType | null>(null);
  const itemsPerPage = 5;

  const sortedData = Array.isArray(data)
    ? [...data].sort((a, b) => {
      return (
        new Date(b.date_time_of_cleaning).getTime() -
        new Date(a.date_time_of_cleaning).getTime()
      );
    })
    : [];

  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, endIndex);

  if (!data || data.length === 0) {
    return <p className="text-center text-gray-500">{t("Loading")}...</p>;
  }

  function formatDateAndTime(isoDate: string, locale: string) {
  const dayOfWeekNamesByLocale: Record<string, string[]> = {
    ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
    ky: ["Жк", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  };

  const dayOfWeekNames = dayOfWeekNamesByLocale[locale] || dayOfWeekNamesByLocale["ky"];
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
    <div className="p-4 mobile:pt-0 bg-white mobile:bg-[#F5F5F5] rounded-xl shadow-md mobile:shadow-none">
      <div className="space-y-5">
        {/* Header */}
        <div className="bg-[#2F80ED1A] rounded-xl py-5 px-3 text-gray-700 font-medium text-sm gap-3 grid grid-cols-7 items-center overflow-x-auto laptop:grid-cols-3 laptop:hidden">
          <p className="text-[#000000]">№ {t("app")}</p>
          <p className="text-[#000000]">{t("dateTime")}</p>
          <p className="text-[#000000]">{t("service")}</p>
          <p className="text-[#000000]">{t("company")}</p>
          <p className="text-[#000000]">{t("status")}</p>
          <p className="text-[#000000] text-center">{t("price")}</p>
          <p className="text-[#000000] text-center">{t("action")}</p>
        </div>

        {/* Items */}
        {paginatedData?.map((item) => {
          const { formattedDate, timeBlock } = formatDateAndTime(
            item.date_time_of_cleaning, locale
          );
          const firstService = item.reservation_services[0];
          return (
            <div
              onClick={() => {
                setSelectedOrder(item);
                setIsVisible(true);
              }}
              key={item.id}
              className="bg-[#FBFBFB] mobile:bg-white border border-[#EDEDED] rounded-xl p-3 gap-3 grid grid-cols-7 items-center cursor-pointer hover:shadow-md transition overflow-x-auto laptop:grid-cols-3"
            >
              <div className="flex items-center gap-1 laptop:hidden text-sm">
                <Image
                  src="/chevron-left.svg"
                  alt="chevron-left"
                  width={24}
                  height={24}
                />
                <p>№{item.id}</p>
              </div>

              <div className="flex items-center gap-3 laptop:justify-center">
                <Image
                  src="/chevron-left.svg"
                  alt="chevron-left"
                  width={24}
                  height={24}
                  className="hidden laptop:block"
                />
                <div className="flex flex-col items-start">
                  <p className="text-sm">{formattedDate}</p>
                  <p className="text-sm">{timeBlock}</p>
                </div>
              </div>

              <div className="flex flex-col gap-[6px] laptop:justify-center laptop:items-center">
                <p className="block text-sm text-[#7D7D7D]">
                  {t("duration")}... ~3{t("hours")}
                </p>
                {firstService && (
                  <p key={item.id} className="block text-sm laptop:text-center">
                    {(firstService.service[
                      `name_${currentLocale}`
                    ] as keyof ServiceNameType) ?? firstService.service.name_ky}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1 laptop:hidden">
                <p>{item.company.name}</p>
                <div className="flex items center gap-1">
                  <Image
                    src="/star_feedback_in.svg"
                    alt="star"
                    width={12}
                    height={12}
                  />
                  <p className="text-sm text-[#222222]">
                    4.90 · 0 {t("reviews")}
                  </p>
                </div>
              </div>

              <div className="laptop:hidden whitespace-nowrap">
                <StatusBadge status={item.status} />
              </div>

              {firstService ? (
                <div
                  key={item.id}
                  className="font-medium laptop:hidden flex justify-end"
                >
                  <p>
                    {item.reservation_services.reduce(
                      (
                        sum: number,
                        serviceItem: { cleaning_area?: number; price?: number }
                      ) => {
                        if (!serviceItem.cleaning_area || !serviceItem.price)
                          return sum;
                        return (
                          sum + serviceItem.cleaning_area * serviceItem.price
                        );
                      },
                      0
                    )}{" "}
                    {t("som")}
                  </p>
                </div>
              ) : (
                <div
                  key={item.id}
                  className="font-medium laptop:hidden flex justify-end"
                >
                  <p>0 {t("som")}</p>
                </div>
              )}
              <div className="flex items-center justify-center">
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
      <ModalInfo
        setIsVisible={setIsVisible}
        isVisible={isVisible}
        data={selectedOrder}
        user={user}
      />
    </div>
  );
}
