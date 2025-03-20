"use client";
import React, { useEffect, useState } from "react";
import { api } from "../../axios";
import { CategoryType, CompanyItemType } from "./types";
// import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Icon from "@/components/UI/icon/icon";
import CategoryModal from "./components/CategoryModal/CategoryModal";
import CategoryItem from "./components/CategoryItem/CategoryItem";
import Footer from "@/components/Footer/Footer";
import { useQuery } from "@tanstack/react-query";
import Pagination from "../account/appeal/Pagination";

type FavoriteType = {
  id: number;
  company: number; // ID компании, которая в избранном
};

export default function CompanyList() {
  const t = useTranslations();
  const [companies, setCompanies] = useState<CompanyItemType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [categoryId, setCategory] = useState<number | null>(null);
  const [serviceId, setService] = useState<number | null>(null);
  const [categoryVisible, setCategoryVisible] = useState(false);

  const [currentPage, setCurrentPage] = useState<number>(0);
  const itemsPerPage = 18;
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = companies?.slice(startIndex, endIndex);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("access") : null;

  const getLocalStorageItem = (key: string) =>
    typeof window !== "undefined" ? localStorage.getItem(key) : null;

  useEffect(() => {
    const category = getLocalStorageItem("categoryId");
    setCategory(category ? Number(category) : null);
  }, []);

  useEffect(() => {
    const lsCategoryId = getLocalStorageItem("categoryId");

    api
      .get("/companies/", {
        params: {
          services__service_id: serviceId,
          category_id: serviceId ? null : categoryId ?? lsCategoryId,
        },
      })
      .then((res) => {
        console.log("АЙДИ СЕРВИСА",serviceId,"АЙДИ КАТЕГОРИИ",categoryId)
        setCompanies(res.data.results);
      })
      .catch(console.error);
  }, [serviceId, categoryId]);

  useEffect(() => {
    api
      .get("/directories/categories/")
      .then((res) => setCategories(res.data.results))
      .catch(console.error);
  }, []);

  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!token) return [];
      const response = await api.get("/favorites/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.results;
    },
    enabled: Boolean(token), // Безопасная проверка
  });

  const onChangeService = (value: number) => {
    setService(Number(value));
    if (typeof window !== "undefined")
      localStorage.setItem("categoryId", String(value));
    setCategory(null);
  };

  const onChangeCategory = (id: number) => {
    setCategory(id);
    setService(null);
  };

  const onResetFilter = () => {
    setService(null);
    setCategory(null);
    setCurrentPage(0)
    if (typeof window !== "undefined") localStorage.removeItem("categoryId");
  };

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        <h3 className="text-base text-black-300 py-5 font-normal">
          {t("searchResults")} {companies.length}+
        </h3>
        <div className="flex flex-row tablet:flex-col gap-6">
          <div className="w-1/4 border border-[#0000001A] rounded-2xl p-6 tablet:hidden h-screen">
            <span className="flex flex-row justify-between py-5">
              <h3 className="text-black-100 text-xl font-normal text-[20px]">
                {t("categories")}
              </h3>
              <button className="border rounded-[100px] px-1 py-1 hover:bg-gray-75 transition duration-300">
                <Icon icon="/setting_icon.svg" width={20} height={20} />
              </button>
            </span>
            <ul className="flex flex-col border-t border-b gap-6 py-6">
              {categories.map((category) => (
                <CategoryItem
                  key={category.id}
                  categoryId={categoryId}
                  onChangeCategory={onChangeCategory}
                  onChangeService={onChangeService}
                  serviceId={serviceId}
                  id={category.id} // Передаем ID основной категории
                  name_ru={category.name_ru}
                  name_ky={category.name_ky}
                  name_en={category.name_en}
                  icon={category.icon}
                >
                  {category.children}
                </CategoryItem>
              ))}
            </ul>
            <button
              onClick={onResetFilter}
              className="bg-blue-100 my-6 rounded-[62px] py-4 px-5 text-sm text-normal text-white w-full hover:bg-blue-300 transition duration-300"
            >
              {t("resetFilter")}
            </button>
          </div>
          <div className="w-9/12 tablet:w-full mobile:w-full">
            <div className="grid grid-cols-3 gap-4 justify-center flex-wrap tablet:grid-cols-2 mobile:grid-cols-1 tablet:w-full h-auto tablet:pt-5 tablet:flex-wrap">
              {paginatedData?.map((company) => (
                <CompanyCard
                  key={company.id}
                  {...company}
                  favoritesData={favoritesData}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <Pagination
            totalPages={Math.ceil(companies?.length / itemsPerPage)}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            activeTab={0}
          />
        </div>
      </div>
      <div className="hidden flex-row justify-between tablet:flex gap-3">
        <button
          onClick={() => setCategoryVisible(true)}
          className="flex flex-row items-center justify-between border px-4 py-2 w-6/12 rounded-[20px] hover:bg-gray-75 transition duration-300"
        >
          <p className="text-[20px] mobile:text-base">{t("categories")}</p>
          <span className="border rounded-full p-2 bg-white items-center">
            <Icon icon="/setting_icon.svg" width={20} height={20} />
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
