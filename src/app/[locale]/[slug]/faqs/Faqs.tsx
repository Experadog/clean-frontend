import React from "react";
import FaqsItem from "./faqsItem/FaqsItem";
import { useQuery } from "@tanstack/react-query";
import { getFaqsCompany } from "../api/api";
import { FaqsType } from "../types";
import {useTranslations} from 'next-intl';

export default function Faqs({ companyId }: { companyId: number }) {
  const t = useTranslations();
  const { data } = useQuery({
    queryKey: ["fags"],
    queryFn: () => getFaqsCompany(companyId),
    select: (data) => data.data,
  });

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6" id="questions">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl text-[#101828] mobile:text-xl font-semibold leading-[44px]">
            {t('frequentlyAskedQuestions')}
          </h2>
        </div>
        <div className="flex flex-col gap-4 mt-6">
          {data?.results.map((item: FaqsType, key: number) => {
            return (
              <FaqsItem
                key={key}
                question={item.question}
                answer={item.answer}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
