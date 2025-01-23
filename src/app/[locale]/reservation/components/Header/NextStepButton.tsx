import React from "react";
import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";


type NextStepButtonProps = {
  isRouteComplete: boolean; // Доступность кнопки
  handleNext: () => void; // Обработчик нажатия
  variant?: "desktop" | "mobile"; // Варианты для разной стилизации
  pathname: string; // Текущий маршрут
};

export default function NextStepButton({
  isRouteComplete,
  handleNext,
  variant = "desktop", // По умолчанию десктопная версия
  pathname,
}: NextStepButtonProps) {
  const t = useTranslations();
  // Внутренняя функция для определения последнего шага
  const isLastStep = React.useMemo(() => {
    return pathname === "/reservation/additionally"; // Укажите последний маршрут
  }, [pathname]);

  const baseStyles = "text-white flex items-center rounded-[199px]";
  const desktopStyles = "gap-[6px] text-base font-semibold py-[15px] px-6";
  const mobileStyles =
    "w-full flex flex-row justify-center py-[19px] text-base font-medium";
  const bgColor = isRouteComplete ? "bg-[#0162DD]" : "bg-[#4F4F4F]";
  const currentStyles =
    variant === "desktop" ? desktopStyles : mobileStyles;

  return (
    <button
      disabled={!isRouteComplete}
      onClick={handleNext}
      className={`${baseStyles} ${currentStyles} ${bgColor}`}
    >
      <span>{isLastStep ? t('design') : t('next')}</span>
      <Icon icon="/arrow_right_white_icon.svg" width={24} height={24} />
    </button>
  );
}
