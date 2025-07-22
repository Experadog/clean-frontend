"use client";

import Image from "next/image";
import { useState } from "react";

type TabKey = "events" | "comments";

const tabs: { key: TabKey; label: string }[] = [
  { key: "events", label: "Все события" },
  { key: "comments", label: "Комментарий" },
];
export const AppealSidePanel = () => {
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("events");

  const toggleSidePanel = () => {
    setIsSidePanelOpen((prev) => !prev);
  };

  return (
    <div
      className={`absolute top-0 right-0 h-full z-30 transition-transform duration-300 ease-in-out ${isSidePanelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      style={{ width: "45%", minWidth: "290px" }}
    >
      <div className="relative h-full bg-white border-l border-gray-200 shadow-lg">
        <button
          onClick={toggleSidePanel}
          className="absolute left-[-21px] top-[30px] transition z-40"
        >
          <Image
            src={"/side-panel.svg"}
            alt="toggle panel"
            width={20}
            height={20}
          />
        </button>

        <div className="flex gap-4 overflow-x-auto py-6 border-b pl-10">
          <ul className="flex justify-around items-center gap-4 w-[90%]">
            {tabs.map((tab) => (
              <li key={tab.key} className="group relative">
                <button
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative text-[16px] font-medium transition duration-300 whitespace-nowrap ${activeTab === tab.key
                      ? "text-[#000000]"
                      : "text-[#767E8C]"
                    } group-hover:text-[#000000]`}
                >
                  {tab.label}
                  <span
                    className={`absolute bottom-[-24px] left-0 w-full h-[4px] bg-[#0162DD] rounded-t-full scale-0 transition-all duration-300 ${activeTab === tab.key
                        ? "scale-100"
                        : ""
                      } group-hover:scale-100`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 text-[#3D4A5C] text-sm leading-[20px]">
          {activeTab === "events" && (
            <div className="flex gap-4">
              <div className="min-w-[80px] text-right text-[#8C94A6]">
                <p>1 Ноя, 2024</p>
                <p>12:00</p>
              </div>
              <div className="border-l border-[#CDD5DF] pl-4">
                <p className="text-black font-semibold mb-1">
                  Новое обращение
                </p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur
                  adipiscing elit. In sit arcu aliquet ut dui
                  egestas.
                </p>
              </div>
            </div>
          )}

          {activeTab === "comments" && (
            <p className="text-gray-500">Комментариев пока нет</p>
          )}
        </div>
      </div>
    </div>
  );
};
