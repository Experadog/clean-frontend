"use client";
import Icon from "@/components/UI/icon/icon";
import React from "react";
import { FaqsType } from "../../types";

interface FaqsItemProps extends FaqsType {
  isOpen: boolean;
  onToggle: () => void;
}

export default function FaqsItem({
  answer,
  question,
  shadow,
  isOpen,
  onToggle,
}: FaqsItemProps) {
  return (
    <div
      onClick={onToggle}
      className={`flex flex-col border border-b-[#E0DFDC] rounded-2xl py-6 px-8 cursor-pointer ${
        shadow ? "shadow" : "shadow-none"
      }`}
    >
      <div className="flex justify-between">
        <h4 className="text-xl font-medium text-[#1D1F1E]">{question}</h4>
        <button>
          <Icon
            icon={isOpen ? "/minus_icon.svg" : "/add_icon.svg"}
            width={24}
            height={24}
            style="min-w-[24px] min-h-[24px]"
          />
        </button>
      </div>
      {isOpen && <p className="pb-4 pt-8 text-[#646A69]">{answer}</p>}
    </div>
  );
}
