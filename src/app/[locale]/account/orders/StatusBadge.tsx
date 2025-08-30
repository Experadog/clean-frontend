import { useLocale } from "next-intl";

type StatusBadgeProps = {
  status: string;
};

const statusClasses: Record<string, string> = {
  in_processing: "bg-[#FFF1E7] text-[#DB9000] border-[#D6A60B] border",
  transferred_brigade: "bg-[#000000] text-[#FFFFFF] border-[#000000] border",
  execution: "bg-[#E9D8FF] text-[#9649F4] border-[#9649F4] border",
  completed: "bg-[#C9FFE5] text-[#00974F] border-[#00974F] border",
  successfully_completed: "bg-[#D4E7FF] text-[#0162DD] border-[#0162DD] border",
  closed_unsuccessfully: "bg-[#FFA8A8] text-[#D91A1A] border-[#D91A1A] border",
};

const statusTranslations: Record<string, Record<string, string>> = {
  ru: {
    in_processing: "В работе",
    transferred_brigade: "Передан бригаде",
    execution: "На исполнении",
    completed: "Завершен",
    successfully_completed: "Успешно завершен",
    closed_unsuccessfully: "Закрыт неуспешно"
  },
  ky: {
    in_processing: "Иштөөдө",
    transferred_brigade: "Бригнага берилди",
    execution: "Аткарууда",
    completed: "Бүткөн",
    successfully_completed: "Ийгиликтүү бүткөн",
    closed_unsuccessfully: "Ийгиликсиз жабылган"
  },
  en: {
    in_processing: "In progress",
    transferred_brigade: "Transferred to the brigade",
    execution: "In execution",
    completed: "Completed",
    successfully_completed: "Successfully completed",
    closed_unsuccessfully: "Closed unsuccessfully"
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const locale = useLocale();
  const statusClass = statusClasses[status] || "bg-[#D2D6DC] text-black-100";
  const statusText =
    statusTranslations[locale]?.[status] ||
    statusTranslations["ky"]?.[status] ||
    "Статус";

  return (
    <span className={`rounded-[30px] px-[12px] py-[6px] text-[12px] ${statusClass}`}>
      {statusText}
    </span>
  );
}
