"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useState } from "react";
import { getOrders, getUserApi } from "../api/api";
import DescriptionForPages from "../components/descriptionForPages/DescriptionForPages";
import Table from "./Table";
import Tabs from "./Tabs";

const tabsByLocale: Record<string, string[]> = {
  ru: ["Все", "В работе", "Передан бригаде", "На исполнении", "Завершен", "Успешно завершен", "Закрыт неуспешно"],
  ky: ["Баары", "Иштөөдө", "Аякталды", "Баш тартуу"],
  en: ["All", "In Work", "Completed", "Declined"],
};

const statusTabs = [
  "in_processing",
  "transferred_brigade",
  "execution",
  "completed",
  "successfully_completed",
  "closed_unsuccessfully"
];

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  avatar: string | null;
  phone: string;
  email: string;
  username: string;
  role: string;
  telegram: string | null;
  company_id: number | null;
  employee_id: number | null;
};

export default function Orders() {

  const { data } = useQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
    select: (data) => ({
      ...data,
      results: data.data.results.filter((order: { status: string }) => order.status !== "draft"),
    }),
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
  });

  const { data: userData } = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  const { isMobile, isSidebarOpen } = useReservationContext();

  const locale = useLocale();
  const tabs = tabsByLocale[locale] || tabsByLocale["ky"];

  const [activeTab, setActiveTab] = useState<number>(0);
  const filterStatus = statusTabs[activeTab - 1];

  const filteredData =
    activeTab === 0
      ? data?.results
      : data?.results.filter(
        (order: { status: string }) => order.status === filterStatus
      );

  return (
    <div
      className={`max-w-[1080px] pt-6 mobile:p-0 h-screen ${isMobile && isSidebarOpen ? "hidden" : "block"
        }`}
    >
      {!isMobile && <DescriptionForPages className="mb-4" descriptionKey="my_orders" />}
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <Table
        data={filteredData}
        activeTab={activeTab}
        user={userData as User}
      />
    </div>
  );
}
