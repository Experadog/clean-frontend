import React from "react";
import { WorkTimesItemType } from "../types";
import { useTranslations } from "next-intl";
import Image from "next/image";

interface WorkTimesProps {
  workTimesData: WorkTimesItemType[];
}

export default function WorkTimes({ workTimesData }: WorkTimesProps) {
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
            {t("openingHours")}
          </h2>
        </div>
        {workTimesData?.length ? (
          <div className="flex flex-row flex-wrap mt-5">
            {workTimesData?.map((item: WorkTimesItemType) => {
              return (
                <div
                  className={`basis-[14%] mobile:basis-2/4 border-2${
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
                      item.is_closed
                        ? " border-t-rose-100"
                        : "border-yellow-100"
                    } `}
                  >
                    {item.is_closed ? (
                      <p>{t("dayOff")}</p>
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
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
            <Image
              src="/noWorkTimes.svg"
              alt="no work times"
              width={132}
              height={116}
            />
            <p className="text-[#767E8C] font-normal text-base">
              Часы работы отсутствуют
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
