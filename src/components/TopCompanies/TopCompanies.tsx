"use client";
import React from "react";
import Icon from "../UI/icon/icon";
import TopCompanyCard from "./TopCompanyCard";
import { CompanyItemType } from "@/app/[locale]/company-list/types";
import { useTranslations } from "next-intl";

type TopCompaniesProps = {
  topCompanies: { companies: CompanyItemType[] }[];
};

export default function TopCompanies({ topCompanies }: TopCompaniesProps) {
  const t = useTranslations();

  const allCompanies = topCompanies.flatMap((main) => main.companies);
  const renderCompanies = (companies: CompanyItemType[], isMobile: boolean) => (
    <div
      className={`mt-8 flex flex-wrap gap-4 ${
        isMobile ? "mobile:flex hidden" : "mobile:hidden"
      }`}
    >
      {companies.map((company) => (
        <TopCompanyCard key={company.id} {...company} />
      ))}
    </div>
  );

  return (
    <div className="container tablet:px-[1rem] mobile:px-[1rem]">
      <div className="flex justify-center mt-[124px] mobile:mt-12">
        <h2 className="text-[32px] font-medium text-black-100 text-center mobile:text-2xl">
          {t("mainPageTitle1")}
        </h2>
      </div>

      {renderCompanies(allCompanies, false)}
      {renderCompanies(allCompanies.slice(0, 4), true)}

      <div className="flex justify-center">
        <button className="border hidden w-[65%] mt-5 mb-8 mobile:flex items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300">
          <p className="text-lg leading-6">{t("seeAll")}</p>
          <Icon icon="/arrow_right.svg" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
