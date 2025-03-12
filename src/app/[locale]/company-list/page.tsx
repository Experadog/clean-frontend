"use client";
import React, { useEffect, useState } from "react";
import { api } from "../../axios";
import { CategoryType, CompanyItemType } from "./types";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Icon from "@/components/UI/icon/icon";
import CategoryModal from "./components/CategoryModal/CategoryModal";
import CategoryItem from "./components/CategoryItem/CategoryItem";
import Footer from "@/components/Footer/Footer";
import Cookies from "js-cookie";

export default function CompanyList() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [categoryId, setCategory] = useState<number | null>(null);
  const [serviceId, setService] = useState<number | null>();
  const [categoryVisible, setCategoryVisible] = useState(false);

  const cookieCategoryId = Cookies.get("categoryId");
  const lsCategoryId = localStorage.getItem("categoryId");

  useEffect(() => {
    setCategory(Number(category));
  }, [category]);

  useEffect(() => {
    api
      .get("/companies/", {
        params: {
          services__service_id: serviceId,
          category_id: serviceId ? null : cookieCategoryId ?? lsCategoryId,
        },
      })
      .then((res) => {
        setCompanies(res.data.results);
      });
  }, [serviceId]);

  const onChangeService = (value: string) => {
    setService(Number(value));
    localStorage.removeItem("categoryId");
    setCategory(null);
  };

  useEffect(() => {
    api
      .get("/directories/categories/")
      .then((res) => {
        setCategories(res.data.results);
      })
      .catch((e) => {
        console.log(e);
      });
  }, []);

  const onResetFilter = () => {
    setService(null);
  };

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        <h3 className="text-base text-black-300 py-5 font-normal">
          {t("searchResults")} {companies.length}+
        </h3>
        <div className="flex flex-row tablet:flex-col gap-6">
          <div className="w-1/4 border border-[#0000001A] rounded-2xl p-6 tablet:hidden h-screen">
            <input
              placeholder={t("search")}
              type="text"
              className="border text-base rounded-[10px] px-[18px] py-[15px] w-full"
            />
            <span className="flex flex-row justify-between py-5">
              <h3 className="text-black-100 text-xl font-normal text-[20px]">
                {t("categories")}
              </h3>
              <button className="border rounded-[100px] px-1 py-1 hover:bg-gray-75 transition duration-300">
                <Icon icon={"/setting_icon.svg"} width={20} height={20} />
              </button>
            </span>
            <ul className=" flex flex-col border-t border-b gap-6 py-6">
              {categories?.map((category: CategoryType, key) => {
                return (
                  <CategoryItem
                    key={key}
                    serviceId={serviceId}
                    name_ru={category.name_ru}
                    name_ky={category.name_ky}
                    name_en={category.name_en}
                    // eslint-disable-next-line react/no-children-prop
                    children={category.children}
                    onChangeService={onChangeService}
                    id={category.id}
                    icon={category.icon}
                  />
                );
              })}
            </ul>
            <button
              onClick={onResetFilter}
              className="bg-blue-100 my-6 rounded-[62px] py-4 px-5 text-sm text-normal text-white w-full hover:bg-blue-300 transition duration-300"
            >
              {t("resetFilter")}
            </button>
          </div>
          <div className="w-9/12 tablet:w-full mobile:w-full">
            <div className="grid grid-cols-3  gap-4 justify-center flex-wrap tablet:grid-cols-2 mobile:grid-cols-1 tablet:w-full h-auto tablet:pt-5  tablet:flex-wrap">
              {companies.map((company: CompanyItemType) => {
                return (
                  <CompanyCard
                    key={company.id}
                    name={company.name}
                    id={company.id}
                    logo={company.logo}
                    background_photo={company.background_photo}
                    certified_company={company.certified_company}
                    slug={company.slug}
                    is_favorite={company.is_favorite}
                    services={company.services}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="hidden flex-row justify-between tablet:flex gap-3">
        <button
          onClick={() => setCategoryVisible(true)}
          className="flex flex-row items-center justify-between border px-4 py-2 w-6/12 rounded-[20px]  hover:bg-gray-75 transition duration-300"
        >
          <p className="text-[20px] mobile:text-base">{t("categories")}</p>
          <span className="border rounded-full p-2 bg-white items-center">
            <Icon icon={"/setting_icon.svg"} width={20} height={20} />
          </span>
        </button>
        <button className="border px-2 py-4 w-6/12 rounded-[20px] hover:bg-gray-75 transition duration-300">
          <p className="text-[20px] mobile:text-base">{t("sorting")}</p>
        </button>
      </div>
      <Footer />
      <CategoryModal
        categories={categories}
        categoryVisible={categoryVisible}
        setCompanies={setCompanies}
        setCategoryVisible={setCategoryVisible}
      />
    </>
  );
}
