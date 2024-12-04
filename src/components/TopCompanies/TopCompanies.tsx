"use client";
import { api } from "@/app/axios";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Icon from "../UI/icon/icon";
import { CompanyItemType } from "@/app/company-list/types";
import { useRouter } from "next/navigation";

export default function TopCompanies() {
  const [topCompanies, setTopCompanies] = useState([]);
  const [error, setError] = useState(null);
  const [stars] = useState([1, 2, 3, 4, 5]);
  const navigation = useRouter();

  useEffect(() => {
    api
      .get("/pages/main/")
      .then((res) => {
        setTopCompanies(res.data.results);
      })
      .catch((e) => {
        setError(e);
      });
  }, []);

  if (error) return null;

  return (
    <div className="container tablet:px-[1rem] mobile:[1rem]">
      <div className="item-center flex justify-center mt-[124px] mobile:mt-12">
        <h2 className="text-[32px] font-medium text-black-100 text-center mobile:text-2xl">
          Топ клиниговые компании вокуруг вас
        </h2>
      </div>
      <div className="mt-8 flex-row justify-center flex flex-wrap gap-5 mobile:hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          new Array(10)
            .fill(null)
            .map(() => ({ ...main.companies[0] }))
            .map((company: CompanyItemType) => {
              return (
                <div
                  onClick={() =>
                    navigation.push(`/company?companyId=${company.id}`)
                  }
                  className="relative border-[#ECECEC] rounded-2xl w-[23%] first:ml-[5px]  tablet:w-[47%] mobile:w-full border hover:cursor-pointer"
                  key={company.id}
                >
                  <div
                    className=" flex justify-center relative flex-1 pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-full h-[158px]"
                    style={{
                      backgroundImage: `url(${company.background_photo})`,
                      borderRadius: 12,
                    }}
                  >
                    <div className="absolute top-[16px] right-[16px] flex">
                      <Icon
                        icon={"/favorite_icon.svg"}
                        width={24}
                        height={24}
                      />
                    </div>
                    <div className="absolute  top-[73%]">
                      <Image
                        className="rounded-full bg-cover"
                        src={company.logo}
                        alt={"logo"}
                        width={84}
                        height={84}
                      />
                      {company?.certified_company ? (
                        <div className="absolute bottom-0 right-0">
                          <Icon
                            icon="/certificate_company_icon.svg"
                            width={24}
                            height={24}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center mt-12">
                    <h2 className="text-base text-[#1C1C1C] px-3 text-center font-medium">
                      {company.name}
                    </h2>
                    <p className="text-xs text-gray-500 font-normal">
                      Выполнено заказов:
                      <span className="text-base text-black-100 px-3">0</span>
                    </p>
                    <span className="text-base opacity-55 text-[#3B3F5C] flex flex-row font-normal">
                      {stars.map((star) => {
                        return (
                          <Icon
                            key={star}
                            icon={"/star_feedback_in.svg"}
                            width={16}
                            height={16}
                          />
                        );
                      })}
                      0 отзывов
                    </span>
                  </div>
                  <div className="gap-2 flex flex-row flex-wrap scroll-smooth p-3 justify-center text-[#000000] tablet:text-[#000000] mobile:text-[#000000]">
                    {company.services.slice(0, 4).map((service) => {
                      return (
                        <button
                          title={service}
                          key={service}
                          className="rounded-[100px] text-[#000000] tablet:text-[#000000] mobile:text-[#000000] whitespace-nowrap overflow-hidden  truncate text-ellipsis bg-gray-600 text-xs px-3 py-2"
                        >
                          {service}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
        )}
      </div>
      <div className="mt-14 flex-row justify-center flex-wrap gap-5 mobile:flex hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          new Array(4)
            .fill(null)
            .map(() => ({ ...main.companies[0] }))
            .map((company: CompanyItemType) => {
              return (
                <div
                  onClick={() =>
                    navigation.push(`/company?companyId=${company.id}`)
                  }
                  className="bg rounded-2xl w-[23%] first:ml-[5px]  tablet:w-[47%] mobile:w-full border hover:cursor-pointer"
                  key={company.id}
                >
                  <div
                    className=" flex justify-center relative flex-1 pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-full h-[158px]"
                    style={{
                      backgroundImage: `url(${company.background_photo})`,
                      borderRadius: 12,
                    }}
                  >
                    <Image
                      className="rounded-full bg-cover absolute top-[73%]"
                      src={company.logo}
                      alt={"logo"}
                      width={84}
                      height={84}
                    />
                  </div>
                  <div className="flex flex-col items-center justify-center mt-12">
                    <h2 className="text-base px-3 text-center font-medium">
                      {company.name}
                    </h2>
                    <p className="text-xs text-gray-500 font-normal">
                      Выполнено заказов:
                      <span className="text-base text-black-100 px-3">0</span>
                    </p>
                    <span className="text-base opacity-55 flex flex-row font-normal">
                      {stars.map((star) => {
                        return (
                          <Icon
                            key={star}
                            icon={"/star_feedback_in.svg"}
                            width={16}
                            height={16}
                          />
                        );
                      })}
                      0 отзывов
                    </span>
                  </div>
                  <div className="gap-2 flex flex-wrap scroll-smooth p-3 justify-center">
                    {company.services.slice(0, 4).map((service) => {
                      return (
                        <button
                          title={service}
                          key={service}
                          className="rounded-[100px] whitespace-nowrap overflow-hidden  truncate text-ellipsis bg-gray-600 text-xs px-3 py-2"
                        >
                          {service}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
        )}
      </div>
      <div className="flex justify-center">
        <button className="border hidden w-[65%] mt-5 mb-8 mobile:flex justify-center items-center gap-2   border-black-600 rounded-[200px] px-6 py-4">
          <p className="text-lg  leading-6"> Посмотреть все</p>
          <Icon icon={"/arrow_right.svg"} width={24} height={24}></Icon>
        </button>
      </div>
    </div>
  );
}
