import React, { useState } from "react";
import Image from "next/image";
import { ModalTabs } from "./components/ModalTabs";
import { Information } from "./components/Information";
import { ReservationItemType } from "./Table";
import { ClientInfo } from "./components/ClientInfo";
import { User } from "./Appeal";
import { OrderInfo } from "./components/OrderInfo";
import { AditionalDetails } from "./components/AditionalDetails";
import { Payment } from "./components/Payment";
import { Executors } from "./components/Executors";
import { Review } from "./components/Review";
import { useReservationContext } from "@/Context/ReservationContext";

const tabs = [
  "Общая информация",
  "Клиент",
  "Информация о заказе",
  "Оплата",
  "Дополнительные детали",
  "Исполнители",
  "Отзыв",
];

const statusTabs = [
  {
    id: 0,
    text: "В работе",
    image: "orangeArrowBg.svg",
    color: "#DB9000",
  },
  {
    id: 1,
    text: "Передан бригаде",
    image: "blackArrowBg.svg",
    color: "#000000",
  },
  {
    id: 2,
    text: "На исполнении",
    image: "purpleArrowBg.svg",
    color: "#9649F4",
  },
  {
    id: 3,
    text: "Завершен",
    image: "greenArrowBg.svg",
    color: "#00974F",
  },
];

interface ModalInfoProps {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  data: ReservationItemType | null; // Данные о заказе
  user: User;
}

export default function ModalInfo({
  isVisible,
  setIsVisible,
  data,
  user,
}: ModalInfoProps) {
  const [activeTab, setActiveTab] = useState(0);
  const { isMobile } = useReservationContext();

  if (!data || !isVisible) return null;

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <Information data={data} />;
      case 1:
        return <ClientInfo data={data} user={user} />;
      case 2:
        return <OrderInfo data={data} user={user} />;
      case 3:
        return <Payment />;
      case 4:
        return <AditionalDetails data={data} user={user} />;
      case 5:
        return <Executors />;
      case 6:
        return <Review />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`w-full max-w-[1000px] absolute top-[78px] tablet:top-0 right-0 bg-white z-20 border border-[#E6E9F2] ${
        isMobile ? "" : "h-screen"
      }`}
    >
      <button
        className="absolute left-[-16px] top-[30px] tablet:left-[5px] tablet:top-[20px]"
        onClick={() => {
          setActiveTab(0);
          setIsVisible(false);
        }}
      >
        <Image src={"/cancel_gray.svg"} width={32} height={32} alt="ss" />
      </button>
      <div>
        <div className="border-b pb-4 pl-6 pt-8 tablet:pt-4 tablet:pl-10">
          <div className="tablet:border-l tablet:pl-2">
            <p className="text-2xl font-medium tablet:text-xs">
              Заказ №{data.id}
            </p>
            <p className="hidden tablet:block text-[#39434F] text-base font-semibold">
              Мои обращения
            </p>
          </div>
        </div>
        <ModalTabs
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        <div className="mt-6 border-b pb-4 flex items-center justify-around gap-[1px] text-base overflow-x-auto">
          {statusTabs.map((item) => (
            <div
              key={item.id}
              style={{ backgroundImage: `url('/${item.image}')` }}
              className="min-w-[210px] h-[42px] flex items-center justify-center"
            >
              <span style={{ color: `${item.color}` }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {renderTabContent()}
    </div>
  );
}
