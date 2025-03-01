import { Locale } from "@/i18n/routing";
import React from "react";
import { useParams } from "next/navigation";
import { updateReservationStep } from "../../api/api";

type RouteItemType = {
  status: boolean;
  state: string;
  link: {
    name_ru: string;
    name_ky: string;
    name_en: string;
  };
};

type RouteListProps = {
  routes: RouteItemType[];
  pathname: string;
  isCompact?: boolean;
  refetchReservation?: () => void; // Теперь необязательный
};

export default function RouteList({ routes, pathname, isCompact = false, refetchReservation }: RouteListProps) {
  const params = useParams();
  const currentLocale = params.locale as Locale;

  // Получаем индекс текущего шага
  const currentStepIndex = routes.findIndex((nav) => pathname === `/reservation/${nav.state}`);

  const handleStepClick = async (state: string) => {
    try {
      await updateReservationStep({ state });
      if (typeof refetchReservation === "function") {
        await refetchReservation();
      } else {
        console.error("refetchReservation is not a function:", refetchReservation);
      }
      window.location.href = `/${currentLocale}/reservation/${state}`;
    } catch (error) {
      console.error("Ошибка при смене шага:", error);
    }
  };

  return (
    <nav
      style={isCompact ? { overflow: "auto", width: "100%", scrollbarWidth: "none", msOverflowStyle: "none" } : {}}
      className={`flex flex-row ${isCompact ? "snap-x w-full py-6" : "gap-7"}`}
    >
      <ul className={`flex flex-row ${isCompact ? "gap-7" : ""}`}>
        {routes.map((nav, key) => {
          const isCompleted = key < currentStepIndex; // Все предыдущие шаги
          const isCurrent = key === currentStepIndex; // Текущий шаг
          
          return (
            <li
              key={key}
              className={`flex ${isCompact ? "w-[20%]" : ""} flex-row items-center gap-2 cursor-pointer`}
              onClick={() => handleStepClick(nav.state)}
            >
              <div
                className={`rounded-md border ${
                  isCompleted || isCurrent ? "bg-[#0162DD]" : "bg-[#ABABAB]"
                } py-[3px] px-2 text-white`}
              >
                {isCompleted ? "✓" : key + 1}
              </div>
              <p className={`text-sm font-semibold ${isCompleted || isCurrent ? "text-[#0162DD]" : "text-[#ABABAB]"}`}>
                {nav.link[`name_${currentLocale}`] ?? nav.link.name_ru}
              </p>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}