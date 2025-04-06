"use client";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAppeals, getUserApi } from "../api/api";
import Tabs from "./Tabs";
import Table from "./Table";
import { useReservationContext } from "@/Context/ReservationContext";

const tabs = ["Все", "В работе", "Завершенные", "Отказано", "Черновики"];
const statusTabs = [
  "new_appeal",
  "transferred_to_order",
  "closed_unsuccessfully",
  "draft",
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
    queryKey: ["reservation"],
    queryFn: () => getAppeals(),
    select: (data) => data.data,
  });

  const { data: userData } = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  const { isMobile, isSidebarOpen } =
    useReservationContext();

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
      className={`max-w-[1080px] pt-6 mobile:p-0 h-screen mobile:mb-[140px] ${
        isMobile && isSidebarOpen ? "hidden" : "block"
      }`}
    >
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <Table
        data={filteredData}
        activeTab={activeTab}
        user={userData as User}
      />
    </div>
  );
}
