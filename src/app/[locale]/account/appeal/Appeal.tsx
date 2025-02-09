'use client'
import React, { useState } from "react";
import Tabs from "./Tabs";
import Table from "./Table";

const tabs = ["Новые обращения", "В обработке", "Переданы в заказ", "Отказано"];
const statusTabs = ["Обращение принято", "В обработке", "Передано в заказ", "Отказан"];

type AppealData = {
  number: string;
  date: string;
  service: string;
  company: string;
  status: string;
  price: string;
};

const mockData: AppealData[] = [
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Обращение принято",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В обработке",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Передано в заказ",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Отказан",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Обращение принято",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Отказан",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Передано в заказ",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В обработке",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "Передано в заказ",
    price: "3200",
  },
  {
    number: "№1231443",
    date: "12.04.2024",
    service: "Название услуги",
    company: "Название компании",
    status: "В обработке",
    price: "3200",
  },
];

export default function Appeal() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const filterStatus = statusTabs[activeTab];
  const filteredData = mockData.filter((order) => order.status === filterStatus);

  return (
    <div className="max-w-[1080px] h-screen">
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <Table data={filteredData} />
    </div>
  );
}
