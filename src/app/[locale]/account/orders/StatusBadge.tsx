import React from "react";

type StatusBadgeProps = {
  status: string;
};

const statusClasses: Record<string, string> = {
  "new_appeal": "bg-[#FFF9E7] text-[#D6A60B] border-[#D6A60B] border",
  "in_processing": "bg-[#FFF9E7] text-[#D6A60B] border-[#D6A60B] border",
  "transferred_to_order": "bg-[#C9FFE5] text-[#00974F] border-[#00974F] border",
  "closed_unsuccessfully": "bg-[#FFF3F2] text-[#D91A1A] border-[#D91A1A] border",
  "draft": "bg-[#E9D8FF] text-[#9649F4] border-[#9649F4] border",
};

const statusTranslations: Record<string, string> = {
  "in_processing": "В работе",
  "new_appeal": "В работе",
  "transferred_to_order": "Завершен",
  "closed_unsuccessfully": "Отменен",
  "draft": "Черновик",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const statusClass = statusClasses[status] || "bg-gray-100 text-black-100";
  const statusText = statusTranslations[status] || "Cтатус";

  return (
    <span className={`rounded-[30px] px-[12px] py-[6px] text-[12px] ${statusClass}`}>
      {statusText}
    </span>
  );
}
