"use client";
import React from "react";
import Icon from "../UI/icon/icon";
import TopCompanyCard from "./TopCompanyCard";
import { CompanyItemType } from "@/app/[locale]/company-list/types";
import {useTranslations} from 'next-intl';
import { useParams } from "next/navigation";

type topCompanies = {
  topCompanies: [];
};
export default function TopCompanies({ topCompanies }: topCompanies) {
  const t = useTranslations();
  const params = useParams();
  const currentLocale = params.locale as string
  return (
    <div className="container tablet:px-[1rem] mobile:[1rem]">
      <div className="item-center flex justify-center mt-[124px] mobile:mt-12">
        <h2 className="text-[32px] font-medium text-black-100 text-center mobile:text-2xl">
          {t('mainPageTitle1')}
        </h2>
      </div>
      <div className="mt-8 flex flex-wrap gap-4 mobile:hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          main.companies.map((company: CompanyItemType) => {
            return (
              <TopCompanyCard
                key={company.id}
                id={company.id}
                name={company.name}
                logo={company.logo}
                background_photo={company.background_photo}
                services={company.services}
                slug={company.slug}
                certified_company={company.certified_company}
                is_favorite={company.is_favorite} 
                currentLocale={currentLocale}
              />
            );
          })
        )}
      </div>
      <div className="mt-14 flex-row justify-center flex-wrap gap-5 mobile:flex hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          main.companies.slice(0, 4).map((company: CompanyItemType) => {
            return (
              <TopCompanyCard
                key={company.id}
                name={company.name}
                id={company.id}
                logo={company.logo}
                services={company.services}
                background_photo={company.background_photo}
                certified_company={company.certified_company}
                slug={company.slug}
                is_favorite={company.is_favorite} 
                currentLocale={currentLocale}
              />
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
