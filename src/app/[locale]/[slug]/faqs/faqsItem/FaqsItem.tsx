"use client";
import Icon from "@/components/UI/icon/icon";
import { useParams } from "next/navigation";
import { FaqsType } from "../../types";

interface FaqsItemProps extends FaqsType {
  isOpen: boolean;
  onToggle: () => void;
}

export default function FaqsItem({
  isOpen,
  onToggle,
  ...faq
}: FaqsItemProps) {
  const params = useParams();
  const currentLocale = params.locale as string;

  const currentQuestion = faq[`question_${currentLocale}` as keyof FaqsType];
  const currentAnswer = faq[`answer_${currentLocale}` as keyof FaqsType];
  return (
    <div
      onClick={onToggle}
      className={`flex flex-col border border-b-[#E0DFDC] rounded-2xl py-6 px-8 cursor-pointer`}
    >
      <div className="flex justify-between">
        <h4 className="text-xl font-medium text-[#1D1F1E]">{currentQuestion}</h4>
        <button>
          <Icon
            icon={isOpen ? "/minus_icon.svg" : "/add_icon.svg"}
            width={24}
            height={24}
            style="min-w-[24px] min-h-[24px]"
          />
        </button>
      </div>
      {isOpen && <p className="pb-4 pt-8 text-[#646A69]">{currentAnswer}</p>}
    </div>
  );
}
