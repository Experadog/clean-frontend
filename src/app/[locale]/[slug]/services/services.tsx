import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getServicesCompany } from "../api/api";
import { ServiceItemType } from "../types";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
// import Image from "next/image";
import Icon from "@/components/UI/icon/icon";

export default function Services({ companyId }: { companyId: number }) {
  const params = useParams();
  const currentLocale = params.locale as string;
  const t = useTranslations();
  const { data } = useQuery({
    queryKey: ["services-company"],
    queryFn: () => getServicesCompany(companyId),
    select: (data) => data.data,
  });

  console.log(data);

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="service">
        <div className="flex justify-between items-center mobile:flex-col">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t("services")}
          </h2>
          <div className="min-w-[315px] mobile:w-full mobile:min-w-[10px] mobile:mt-[10px] relative">
            <input
              type="text"
              placeholder="Поиск"
              className="w-full pl-[18px] py-[15px] border rounded-[10px] focus:outline-none bg-[#FAFAFA]"
            />
            <Icon
              width={24}
              height={24}
              icon="/account_search_icon.svg"
              style="absolute right-[13px] top-[15px]"
            />
          </div>
          {/* <button className="border text-sm text-[#767E8C] flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden hover:bg-gray-75 transition duration-300">
            {t('seeAll')}
          </button> */}
        </div>
        <div className="flex gap-2 items-center pt-8">
          <Icon width={32} height={32} icon="/leaf_icon.svg" />
          <h3 className="text-xl">Уборка</h3>
        </div>
        <div className="flex py-4 gap-4 text-[#000000] overflow-x-auto">
          {data?.results.map((item: ServiceItemType) => {
            return (
              <div
                className="flex flex-col items-center justify-center w-[194px] min-w-[194px] h-[122px] min-h-[122px] rounded-[7px] px-5 py-[14px] hover:cursor-pointer bg-[#F1F1F1] transition duration-300 hover:scale-105"
                key={item.id}
              >
                <div className="border-b-[1px] border-[#ABABAB] text-center">
                  {/* <Icon icon={item.icon} width={32} height={32} /> */}
                  {item.service[
                    `name_${currentLocale}` as keyof typeof item.service
                  ] ?? item.service.name_ru}
                </div>

                <div className="text-center font-bold">
                  <p className="text-xs leading-[24px] text-[#000000] p-0 m-0">
                    {item.price} сом/{item.unit}
                  </p>
                  <p className="text-xs leading-[24px] text-[#767E8C] p-0 m-0">4 дня</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2 items-center pt-2">
          <Icon width={32} height={32} icon="/leaf_icon.svg" />
          <h3 className="text-xl">Химчистка</h3>
        </div>
        <div className="flex py-4 gap-4 text-[#000000] overflow-x-auto">
          {data?.results.map((item: ServiceItemType) => {
            return (
              <div
                className="flex flex-col items-center justify-center w-[194px] min-w-[194px] h-[122px] min-h-[122px] rounded-[7px] px-5 py-[14px] hover:cursor-pointer bg-[#F1F1F1] transition duration-300 hover:scale-105"
                key={item.id}
              >
                <div className="border-b-[1px] border-[#ABABAB] text-center">
                  {/* <Icon icon={item.icon} width={32} height={32} /> */}
                  {item.service[
                    `name_${currentLocale}` as keyof typeof item.service
                  ] ?? item.service.name_ru}
                </div>

                <div className="text-center font-bold">
                  <p className="text-xs leading-[24px] text-[#000000]">
                    {item.price} сом/{item.unit}
                  </p>
                  <p className="text-xs leading-[24px] text-[#767E8C]">4 дня</p>
                </div>
              </div>
            );
          })}
        </div>
        <button className="hidden text-base  border w-full text-[#222222] justify-center rounded-[100px] py-3 border-black-600 mobile:flex hover:bg-gray-75 transition duration-300">
          {t("seeAll")}
        </button>
      </div>
    </div>
  );
}
