import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getWorkTimesCompany } from "../api/api";
import { WorkTimesItemType } from "../types";
import {useTranslations} from 'next-intl';


export default function WorkTimes({ companyId }: { companyId: number }) {
  const { data } = useQuery({
    queryKey: ["work-times"],
    queryFn: () => getWorkTimesCompany(companyId),
    select: (data) => data.data,
  });

  const t = useTranslations();
  
  const daysMap: Record<string, string> = {
    monday: "Пнд",
    tuesday: "Втр",
    wednesday: "Срд",
    thursday: "Чтр",
    friday: "Пят",
    saturday: "Сбт",
    sunday: "Вск",
  };

  const translateDay = (day: string) => daysMap[day] || day;

  const getCurrentDay = () => {
    const today = new Date().toLocaleString("en-US", { weekday: "long" });
    return today;
  };
  const currentDay = getCurrentDay();

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="work-times">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px]">
            {t('openingHours')}
          </h2>
        </div>
        <div className="flex flex-row flex-wrap mt-5">
          {data?.results.map((item: WorkTimesItemType) => {
            return (
              <div
                className={` basis-[14%] mobile:basis-2/4 border-2${
                  item.day === currentDay.toLowerCase()
                    ? " border-2 rounded-xl border-yellow-100"
                    : "border-none"
                } flex flex-col justify-center items-center`}
                key={item.id}
              >
                <p className="text-xl font-bold leading-[27px] text-gray-500 opacity-[50%] py-3">
                  {translateDay(item.day)}
                </p>
                <div
                  className={`flex w-[80%]justify-center px-2 flex-row font-normal text-lg py-3 text-black-200 leading-7
                       ${
                         item.day === currentDay.toLowerCase()
                           ? "border-none"
                           : "border-t-[7px] border-yellow-100 "
                       } ${
                    item.is_closed ? " border-t-rose-100" : "border-yellow-100"
                  } `}
                >
                  {item.is_closed ? (
                    <p>{t('dayOff')}</p>
                  ) : (
                    <>
                      <p>{item.start_time.slice(0, 5)}</p> -
                      <p>{item.end_time.slice(0, 5)}</p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
