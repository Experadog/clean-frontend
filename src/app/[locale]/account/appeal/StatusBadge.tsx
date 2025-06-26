"use client";

import { useLocale } from "next-intl";

type StatusBadgeProps = {
  status: string;
};

const statusClasses: Record<string, string> = {
  new_appeal: "bg-[#E9F3FF] text-[#0162DD] border-[#0162DD] border",
  in_processing: "bg-[#FFF9E7] text-[#D6A60B] border-[#D6A60B] border",
  transferred_to_order: "bg-[#C9FFE5] text-[#00974F] border-[#00974F] border",
  closed_unsuccessfully: "bg-[#FFF3F2] text-[#D91A1A] border-[#D91A1A] border",
  draft: "bg-[#E9D8FF] text-[#9649F4] border-[#9649F4] border",
};

const statusTranslations: Record<string, Record<string, string>> = {
  ru: {
    new_appeal: "Новое обр.",
    in_processing: "В обработке",
    transferred_to_order: "В заказах",
    closed_unsuccessfully: "Отказано",
    draft: "Черновики",
  },
  ky: {
    new_appeal: "Жаңы кайрылуу",
    in_processing: "Иштелүүдө",
    transferred_to_order: "Заказдарда",
    closed_unsuccessfully: "Баш тартылды",
    draft: "Каралып бүтө элек",
  },
  en: {
    new_appeal: "New",
    in_processing: "In Process",
    transferred_to_order: "Ordered",
    closed_unsuccessfully: "Declined",
    draft: "Draft",
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const locale = useLocale();

  const statusClass = statusClasses[status] || "bg-gray-100 text-black-100";
  const statusText =
    statusTranslations[locale]?.[status] || statusTranslations["ru"]?.[status] || "Статус";

  return (
    <span className={`rounded-[30px] px-[12px] py-[6px] text-[12px] ${statusClass}`}>
      {statusText}
    </span>
  );
}
