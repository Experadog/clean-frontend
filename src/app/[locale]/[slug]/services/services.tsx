import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getServicesCompany } from "../api/api";
import { ServiceItemType } from "../types";
import {useTranslations} from 'next-intl';
import { useParams } from "next/navigation";
import Icon from "@/components/UI/icon/icon";

export default function Services({ companyId }: { companyId: number }) {
  const params = useParams();
  const currentLocale = params.locale as string
  const t = useTranslations()
  const { data } = useQuery({
    queryKey: ["services-company"],
    queryFn: () => getServicesCompany(companyId),
    select: (data) => data.data,
  });

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="service">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t('services')}
          </h2>
          <button className="border text-sm text-[#767E8C] flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden hover:bg-gray-75 transition duration-300">
            {t('seeAll')}
          </button>
        </div>
        <div className="grid grid-cols-3 pt-6 gap-4 tablet:grid-cols-2 mobile:grid-cols-1 text-[#000000]">
          {data?.results.map((item: ServiceItemType) => {
            return (
              <div
                className="flex flex-row justify-between group  rounded-[100px] px-5 py-2 leading-[24px] hover:cursor-pointer hover:bg-black-500"
                key={item.id}
              >
                <div className="flex flex-col whitespace-nowrap overflow-hidden  text-ellipsis">
                  {item.service[`name_${currentLocale}` as keyof typeof item.service] ?? item.service.name_ru}
                  <p className="text-xs leading-[24px]">{item.price} сом</p>
                </div>
                <button className="bg-[#000000] rounded-[100px] p-4 py-3 opacity-0 group-hover:opacity-100">
                  <Icon icon={"/north_east_icon.svg"} width={16} height={16} />
                </button>
              </div>
            );
          })}
        </div>
        <button className="hidden text-base  border w-full text-[#222222] justify-center rounded-[100px] py-3 border-black-600 mobile:flex hover:bg-gray-75 transition duration-300">
        {t('seeAll')}
        </button>
      </div>
    </div>
  );
}
