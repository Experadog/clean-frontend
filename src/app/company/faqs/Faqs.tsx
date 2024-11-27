import { useQuery } from "@tanstack/react-query";
import React from "react";
import FaqsItem from "../components/faqsItem/FaqsItem";
import { getFaqsCompany } from "../api/api";
import { FaqsType } from "../types";

export default function Faqs({ companyId }: { companyId: number }) {
  const { data } = useQuery({
    queryKey: ["fags"],
    queryFn: () => getFaqsCompany(companyId),
    select: (data) => data.data,
  });

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6" id="service">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl text-[#101828] mobile:text-xl font-semibold leading-[44px]">
            Часто задаваемые вопросы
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
