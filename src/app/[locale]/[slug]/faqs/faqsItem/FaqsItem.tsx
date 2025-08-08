"use client";
import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";

interface FaqsItemProps {
  isOpen: boolean;
  onToggle: () => void;
  questionKey?: string;
  answerKey?: string;
  question?: string;
  answer?: string;
}

export default function FaqsItem({
  questionKey,
  answerKey,
  question,
  answer,
  isOpen,
  onToggle,
}: FaqsItemProps) {
  const t = useTranslations();

  const getQuestion = () => {
    if (questionKey) return t(questionKey);
    return question ?? "";
  };

  const getAnswer = () => {
    if (answerKey) return t(answerKey);
    return answer ?? "";
  };

  return (
    <div
      onClick={onToggle}
      className="flex flex-col border border-b-[#E0DFDC] rounded-2xl py-6 px-8 cursor-pointer"
    >
      <div className="flex justify-between">
        <h4 className="text-xl font-medium text-[#1D1F1E]">
          {getQuestion()}
        </h4>
        <button>
          <Icon
            icon={isOpen ? "/minus_icon.svg" : "/add_icon.svg"}
            width={24}
            height={24}
            className="min-w-[24px] min-h-[24px]"
          />
        </button>
      </div>
      {isOpen && (
        <p className="pb-4 pt-8 text-[#646A69]">
          {getAnswer()}
        </p>
      )}
    </div>
  );
}
