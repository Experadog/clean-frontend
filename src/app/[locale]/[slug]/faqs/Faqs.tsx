"use client";

import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { FaqsType } from "../types";
import FaqsItem from "./faqsItem/FaqsItem";

// Поддерживаемые локали
type SupportedLocale = "ky" | "ru" | "en";

interface FaqsProps {
  faqsData: FaqsType[];
}

export default function Faqs({ faqsData }: FaqsProps) {
  const t = useTranslations();
  const { resolvedLocale } = useReservationContext();
  const locale = resolvedLocale as SupportedLocale;

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleOpen = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };


  const getLocalized = (
    item: FaqsType,
    type: "question" | "answer"
  ): string => {
    const key = `${type}_${locale}` as keyof FaqsType;
    const value = item[key];
    return typeof value === "string" ? value : "";
  };


  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6" id="questions">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl text-[#101828] mobile:text-xl font-semibold leading-[44px]">
            {t("frequentlyAskedQuestionsCompany")}
          </h2>
        </div>
        {faqsData?.length ? (
          <div className="flex flex-col gap-4 mt-6">
            {faqsData.map((item, index) => (
              <FaqsItem
                key={item.id}
                question={getLocalized(item, "question")}
                answer={getLocalized(item, "answer")}
                isOpen={openIndex === index}
                onToggle={() => toggleOpen(index)}
              />
            ))}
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
              {t("noQuestionsAvailable")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
