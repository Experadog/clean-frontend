"use client";
import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import { FaqsType } from "../../types";

export default function FaqsItem({ answer, question, shadow }: FaqsType) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div
      className={`flex flex-col border border-b-[#E0DFDC] rounded-2xl py-6 px-8 ${
        shadow ? "shadow" : "shadow-none"
      }`}
    >
      <div className="flex flex-row justify-between">
        <h4 className="text-xl font-medium text-[#1D1F1E]">{question}</h4>
        {isOpen ? (
          <button onClick={() => setIsOpen(false)}>
            <Icon icon="/minus_icon.svg" width={24} height={24} />
          </button>
        ) : (
          <button onClick={() => setIsOpen(true)}>
            <Icon icon="/add_icon.svg" width={24} height={24} />
          </button>
        )}
      </div>
      {isOpen ? <p className={`pb-4 pt-8 text-[#646A69]`}>{answer}</p> : null}
    </div>
  );
}
