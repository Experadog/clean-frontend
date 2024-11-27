import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getServicesCompany } from "../api/api";
import { ServiceItemType } from "../types";
import Icon from "@/components/UI/icon/icon";

export default function Services({ companyId }: { companyId: number }) {
  const { data } = useQuery({
    queryKey: ["services-company"],
    queryFn: () => getServicesCompany(companyId),
    select: (data) => data.data,
  });

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="service">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold leading-[32px]">Услуги</h2>
          <button className="border flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden">
            Посмотреть все
          </button>
        </div>
        <div className="grid grid-cols-3 pt-6 gap-4 tablet:grid-cols-2 mobile:grid-cols-1">
          {data?.results.map((item: ServiceItemType) => {
            return (
              <div
                className="flex flex-row justify-between group  rounded-[100px] px-5 py-2 leading-[24px] hover:cursor-pointer hover:bg-black-500"
                key={item.id}
              >
                <div className="flex flex-col whitespace-nowrap overflow-hidden  text-ellipsis">
                  <h3 className="text-base font-medium">{item.service}</h3>
                  <p className="text-xs leading-[24px]">{item.price} сом</p>
                </div>
                <button className="bg-blue-100 rounded-[100px] p-4 py-3 opacity-0 group-hover:opacity-100">
                  <Icon icon={"/north_east_icon.svg"} width={16} height={16} />
                </button>
              </div>
            );
          })}
        </div>
        <button className="hidden border w-full justify-center rounded-[100px] px-3 py-2 border-black-600 mobile:flex">
          Посмотреть все
        </button>
      </div>
    </div>
  );
}
