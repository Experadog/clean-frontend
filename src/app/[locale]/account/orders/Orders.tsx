'use client'
import React, { useState } from "react";
import Tabs from "./Tabs";
import Table from "./Table";

const tabs = ["Все", "В работе", "Завершенные", "Отказано"];
const statusTabs = ["В работе", "Завершен", "Отменен"];

type AppealData = {
  date: string;
  service: string;
  company: string;
  status: string;
  price: string;
};

const mockData: AppealData[] = [
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В работе",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Отменен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Завершен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Отменен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В работе",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Отменен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Завершен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В работе",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Завершен",
    price: "3200",
  },
  {
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В работе",
    price: "3200",
  },
];

export default function Orders() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const filterStatus = statusTabs[activeTab - 1];
  const filteredData =
  activeTab === 0
    ? mockData
    : mockData.filter((order) => order.status === filterStatus);

  return (
    <div className="max-w-[1080px] h-screen">
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <Table data={filteredData} />
    </div>
  );
}
