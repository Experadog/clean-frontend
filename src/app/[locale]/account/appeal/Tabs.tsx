import React from "react";

type TabsProps = {
  tabs: string[];
  activeTab: number;
  setActiveTab: (index: number) => void;
};

export default function Tabs({ tabs, activeTab, setActiveTab }: TabsProps) {
  return (
    <div className="flex justify-between py-3 px-[16px] bg-white mb-[24px] rounded-xl overflow-x-auto w-full gap-14">
      <ul className="flex justify-between items-center gap-10">
        {tabs.map((tab, index) => (
          <li key={index} className="group">
            <button
              onClick={() => setActiveTab(index)}
              className={`relative transition duration-300 whitespace-nowrap text-[15px] ${
                activeTab === index
                ? "text-[#000000]"
                : "text-[#767E8C]"
              } group-hover:text-[#000000]`}
            >
              {tab}
            <span className={`absolute bottom-[-24px] left-0 w-full h-[4px] bg-[#0162DD] rounded-t-full scale-0 transition-all duration-300 ${
              activeTab === index ? "scale-100" : ""
            } group-hover:scale-100`}>
            </span>
            </button>
          </li>
        ))}
      </ul>
      <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-[30px] py-[12px] rounded-full transition duration-300 min-w-[190px] whitespace-nowrap text-[14px] font-semibold">
        Оформить Заказ
      </button>
    </div>
  );
}
