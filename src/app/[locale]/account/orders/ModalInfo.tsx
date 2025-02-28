import React, { useState } from "react";
import Image from "next/image";

type ModalType = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
};

type TabsProps = {
  tabs: string[];
  activeTab: number;
  setActiveTab: (index: number) => void;
};

const tabs = [
  "Общая информация",
  "Клиент",
  "Информация о заказе",
  "Оплата",
  "Дополнительные детали",
  "Исполнители",
  "Отзыв",
];

export default function ModalInfo({ isVisible, setIsVisible }: ModalType) {
  const [activeTab, setActiveTab] = useState(0);

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-[1000px] h-screen absolute top-[82px] right-0 bg-white z-20 border border-[#E6E9F2]">
      <button
        className="absolute left-[-16px] top-[30px]"
        onClick={() => setIsVisible(false)}
      >
        <Image src={"/cancel_gray.svg"} width={32} height={32} alt={"ss"} />
      </button>
      <div className="border-b pb-4 pl-6 pt-8">
        <p>Заказ №1231443</p>
      </div>
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="mt-6 border-b pb-4 flex items-center gap-6 text-[16px] pl-6">
        <span className="px-4 py-2 border border-[#DB9000] bg-[#FFF1E7] text-[#DB9000] rounded-lg">
          В работе
        </span>
        <span className="text-gray-400">→</span>
        <span className="text-gray-500">Передан бригаде</span>
        <span className="text-gray-400">→</span>
        <span className="text-gray-500">На исполнении</span>
        <span className="text-gray-400">→</span>
        <span className="text-gray-500">Завершен</span>
      </div>

      <div className="px-6 py-8">
        <div className="flex items-center gap-6 text-[16px] text-gray-700">
          <div className="flex flex-col gap-[8px] w-[320px]">
            <p className="text-[#767E8C]">Тип обращения</p>
            <p className="text-[#000000]">Звонок</p>
          </div>
          <div className="flex flex-col gap-[8px] w-[320px]">
            <p className="text-[#767E8C]">Тип заказа</p>
            <p className="text-[#000000]">Уборка</p>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-6">
          <div className="flex flex-col gap-[8px] w-[320px]">
            <p className="text-[#767E8C] text-[16px] font-[500]">Компания</p>
            <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
              <Image
                width={64}
                height={64}
                src={"/clear_icon.svg"}
                alt="Master cleaning"
                className="rounded-full"
              />
              <div>
                <p className="font-semibold">Master cleaning</p>
                <p className="text-yellow-500 text-[16px]">
                  ★★★★☆ (0 отзывов)
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-[8px] w-[320px]">
            <p className="text-[#767E8C] text-[16px] font-[500]">Менеджер</p>
            <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
              <Image
                width={64}
                height={64}
                src={"/clear_icon.svg"}
                alt="Master cleaning"
                className="rounded-full"
              />
              <p className="text-gray-500 mr-[31px]">Имя менеджера</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tabs({ tabs, activeTab, setActiveTab }: TabsProps) {
  return (
    <div className="flex gap-4 overflow-x-auto py-6 border-b pl-6">
      <ul className="flex justify-between items center gap-4">
        {tabs.map((tab, index) => (
          <li key={index} className="group">
            <button
              onClick={() => setActiveTab(index)}
              className={`relative text-[16px] font-medium transition duration-300 whitespace-nowrap ${
                activeTab === index ? "text-[#000000]" : "text-[#767E8C]"
              } group-hover:text-[#000000]`}
            >
              {tab}
              <span
                className={`absolute bottom-[-24px] left-0 w-full h-[4px] bg-[#0162DD] rounded-t-full scale-0 transition-all duration-300 ${
                  activeTab === index ? "scale-100" : ""
                } group-hover:scale-100`}
              ></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
