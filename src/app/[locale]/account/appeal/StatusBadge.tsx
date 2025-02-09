import React from "react";

type StatusBadgeProps = {
  status: string;
};

const statusClasses: Record<string, string> = {
  "Обращение принято": "bg-[#E9F3FF] text-[#0162DD] border-[#0162DD] border",
  "В обработке": "bg-[#FFF9E7] text-[#D6A60B] border-[#D6A60B] border",
  "Передано в заказ": "bg-[#C9FFE5] text-[#00974F] border-[#00974F] border",
  "Отказан": "bg-[#FFF3F2] text-[#D91A1A] border-[#D91A1A] border",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const statusClass = statusClasses[status] || "bg-gray-100 text-black-100";

  return (
    <span className={`rounded-[30px] px-[12px] py-[6px] text-sm ${statusClass}`}>
      {status}
    </span>
  );
}
