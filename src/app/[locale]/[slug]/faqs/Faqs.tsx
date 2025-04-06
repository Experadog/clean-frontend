import React, { useState } from "react";
import FaqsItem from "./faqsItem/FaqsItem";
import { FaqsType } from "../types";
import { useTranslations } from "next-intl";
import Image from "next/image";

interface FaqsProps {
  faqsData: FaqsType[];
}

export default function Faqs({ faqsData }: FaqsProps) {
  const t = useTranslations();

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleOpen = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6" id="questions">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl text-[#101828] mobile:text-xl font-semibold leading-[44px]">
            {t("frequentlyAskedQuestions")}
          </h2>
        </div>
        {faqsData?.length ? (
          <div className="flex flex-col gap-4 mt-6">
            {faqsData?.map((item: FaqsType, key: number) => {
              return (
                <FaqsItem
                  key={key}
                  question={item.question}
                  answer={item.answer}
                  shadow={true}
                  isOpen={openIndex === key}
                  onToggle={() => toggleOpen(key)}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
            <Image
              src="/noFaqs.svg"
              alt="no faqs"
              width={132}
              height={116}
            />
            <p className="text-[#767E8C] font-normal text-base">
              Вопросы отсутствуют
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
