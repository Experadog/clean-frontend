import React from "react";
import { useTranslations } from "next-intl";
import { EmployersType } from "../types";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";

interface EmployersProps {
  employersData: EmployersType[];
}

export default function Employers({ employersData }: EmployersProps) {
  const t = useTranslations();
  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="employers">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t("topEmployeesOfTheMonth")}
          </h2>
          <button className="border text-sm text-[#767E8C] flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        </div>

        <div
          className="flex items-center justify-center mr-6 mt-5 mb-5 snap-x"
          style={{
            overflow: "auto",
            width: "100%",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {employersData?.length ? (
            new Array(5)
              .fill(null)
              .map(() => ({ ...employersData[0] }))
              .map((employers: EmployersType, index) => (
                <div
                  className="w-[239px] py-3 h-[231px] mr-4 last:m-0 flex-col gap-4 items-center rounded-2xl bg-sky-700"
                  key={index}
                >
                  <div className="w-[239px] h-auto gap-4 justify-around flex flex-col items-center">
                    <Image
                      className="bg-white rounded-[100px]"
                      width={84}
                      height={84}
                      alt="logo"
                      src={"/employer_default.png"}
                      loading="lazy"
                      unoptimized
                    />
                    <p className="text-base font-semibold leading-5 text-black-100">
                      {employers?.first_name ?? "Неизвестный"}{" "}
                    </p>
                    <div className="flex flex-row items-center justify-between text-[#222222]">
                      <span className="flex flex-row font-normal text-[#222222]">
                        <Icon
                          icon={"/star_user_icon.svg"}
                          width={20}
                          height={20}
                        />
                        <p className="px-1">4.90</p>
                      </span>
                      <span className="px-1">|</span>
                      <span className="flex flex-row">
                        <p>366</p>
                        <p className="px-2">{t("cleanings")}</p>
                      </span>
                    </div>
                    <button className="flex text-black-800 flex-row items-center justify-center bg-transparent ">
                      <span>{t("moreDetails")}</span>
                      <Icon
                        icon={"/arrow_right.svg"}
                        width={24}
                        height={24}
                      ></Icon>
                    </button>
                  </div>
                </div>
              ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
              <Image
                src="/noServices.svg"
                alt="no employers"
                width={132}
                height={132}
              />
              <p className="text-[#767E8C] font-normal text-base">
                Отзывы о сотрудниках отсутствуют
              </p>
            </div>
          )}
        </div>
        {employersData?.length ? (
          <button className="hidden text-base  border w-full text-[#222222] justify-center rounded-[100px] px-3 py-2 border-black-600 mobile:flex hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
}
