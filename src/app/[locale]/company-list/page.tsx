"use client";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import Cookies from 'js-cookie';
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../axios";
import CategoryItem from "./components/CategoryItem/CategoryItem";
import CategoryModal from "./components/CategoryModal/CategoryModal";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Pagination from "./components/Pagination/Pagination";
import { CategoryType, CompanyItemType } from "./types";

type FavoriteType = {
  id: number;
  company: number;
};

export default function CompanyList() {
  const t = useTranslations();
  const { city } = useReservationContext();
  const [companies, setCompanies] = useState<CompanyItemType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [categoryId, setCategory] = useState<number | null>(null);
  const [serviceId, setService] = useState<number | null>(null);
  const [categoryVisible, setCategoryVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openedCategoryId, setOpenedCategoryId] = useState<number | null>(null);
  const itemsPerPage = 18;
  const cityId = city?.id;
  const isSearchActive = !!searchQuery.trim();
  const isFilterActive = !!categoryId || !!serviceId;
  const noResults = companies.length === 0;

  const { data: companiesData, dataUpdatedAt } = useQuery({
    queryKey: ["companies", categoryId, serviceId, currentPage, cityId, searchQuery],
    queryFn: async () => {
      const res = await api.get("/companies/", {
        params: {
          city: cityId,
          category_id: categoryId || serviceId,
          limit: itemsPerPage,
          offset: currentPage * itemsPerPage,
          search: searchQuery,
        },
      });
      return res.data;
    },
    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (companiesData?.results) {
      setCompanies(companiesData.results);
    }
  }, [companiesData, dataUpdatedAt]);

  const paginatedData = useMemo(() => companies || [], [companies]);

  const token =
    // typeof window !== "undefined" ? localStorage.getItem("access") : null;
    typeof window !== "undefined" ? Cookies.get("access_token") : null;

  const getLocalStorageItem = (key: string) =>
    // typeof window !== "undefined" ? localStorage.getItem(key) : null;
    typeof window !== "undefined" ? Cookies.get(key) : null;

  useEffect(() => {
    const cookieValue = getLocalStorageItem("categoryId");
    const selectedId = cookieValue ? Number(cookieValue) : null;
    if (!selectedId || categories.length === 0) return;

    for (const parent of categories) {
      const child = parent.children?.find((c) => c.id === selectedId);
      if (child) {
        setOpenedCategoryId(parent.id);
        setService(child.id);
        Cookies.remove("categoryId");
        return;
      }
    }
    setCategory(selectedId);
    setOpenedCategoryId(selectedId);
    Cookies.remove("categoryId");
  }, [categories]);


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
    enabled: Boolean(token),
  });

  const onChangeService = (value: number) => {
    setService(Number(value));
    setCurrentPage(0);
    if (typeof window !== "undefined")
      // localStorage.setItem("categoryId", String(value));
      Cookies.set("categoryId", String(value));
    setCategory(null);
  };

  const onChangeCategory = (id: number) => {
    setCategory(id);
    setService(null);
    setCurrentPage(0);
  };

  const onResetFilter = () => {
    setService(null);
    setCategory(null);
    setOpenedCategoryId(null);
    setCurrentPage(0);
    // if (typeof window !== "undefined") localStorage.removeItem("categoryId");
    if (typeof window !== "undefined") Cookies.remove("categoryId");
  };

  const totalPages = useMemo(
    () => Math.ceil((companiesData?.count || 0) / itemsPerPage),
    [companiesData]
  );

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        <div className="relative flex justify-center shadow-xl w-full tablet:shadow rounded-[1000px] bg-white mt-4">
          <div className="tablet:flex justify-between py-2 w-full hidden">
            <div className="flex flex-col w-full justify-center px-4 relative">
              <input
                type="text"
                className="text-sm w-full focus:outline-none"
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(0);
                }}
              />
            </div>
            <div className="flex justify-end px-4">
              <button
                type="submit"
                className="w-12 h-12 tablet:w-8 tablet:h-8 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300"
              >
                <Image width={20} height={20} src={"/search_icon.svg"} alt={"search_icon"} />
              </button>
            </div>
          </div>
        </div>
        <h3 className="text-base text-black-300 py-5 font-normal">
          {t("searchResults")} {companies.length}+
        </h3>
        <div className="hidden flex-col items-center tablet:flex gap-4">
          <button
            onClick={() => setCategoryVisible(true)}
            className="flex flex-row items-center justify-between gap-1 border px-4 py-2 w-[300px] rounded-[20px] hover:bg-gray-75 transition duration-300"
          >
            <p className="text-[20px] mobile:text-base">{t("categories")}</p>
            <span className="border rounded-full p-2 bg-white items-center min-w-6 min-h-6">
              <Icon icon="/setting_icon.svg" width={20} height={20} style="w-[20px] h-[20px]" />
            </span>
          </button>
          {/* <button className="border px-2 py-4 w-6/12 rounded-[20px] hover:bg-gray-75 transition duration-300">
              <p className="text-[20px] mobile:text-base">{t("sorting")}</p>
            </button> */}

          <button
            onClick={onResetFilter}
            className="bg-blue-100 rounded-[20px] py-4 px-5 text-sm text-normal text-white w-[300px] hover:bg-blue-300 transition duration-300"
          >
            {t("resetFilter")}
          </button>
        </div>
        <div className="flex flex-row tablet:flex-col gap-6">
          <div className="w-1/4 border border-[#0000001A] rounded-2xl p-6 tablet:hidden h-screen">
            <div className="max-w-[262px] relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(0);
                }}
                placeholder={t("searchCompany")}
                className="w-full pl-[18px] py-[15px] border rounded-[10px] focus:outline-none bg-[#FAFAFA]"
              />
              <Icon
                width={24}
                height={24}
                icon="/account_search_icon.svg"
                style="absolute right-[13px] top-[15px]"
              />
            </div>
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
                  id={category.id}
                  name_ru={category.name_ru}
                  name_ky={category.name_ky}
                  name_en={category.name_en}
                  icon={category.icon}
                  openedCategoryId={openedCategoryId}
                  setOpenedCategoryId={setOpenedCategoryId}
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
                  id={company.id}
                  name={company.name}
                  logo={company.logo}
                  background_photo={company.background_photo}
                  services={company.services}
                  slug={company.slug}
                  certified_company={company.certified_company}
                  is_favorite={company.is_favorite}
                  favoritesData={favoritesData}
                />
              ))}
              {noResults && (
                <div className="col-span-3 py-10 text-center text-gray-500">
                  {isSearchActive ? (
                    <>
                      <h2 className="text-xl font-semibold mb-2">{t("notFound")}</h2>
                      <p>
                        {t("noResultsSearch", { query: searchQuery })}
                      </p>
                    </>
                  ) : isFilterActive ? (
                    <>
                      <h2 className="text-xl font-semibold mb-2">{t("notFound")}</h2>
                      <p>{t("noResultsFilter")}</p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold mb-2">{t("notFound")}</h2>
                      <p>{t("noResultsDefault")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            activeTab={0}
          />
        </div>
      </div>

      <Footer />
      <CategoryModal
        categories={categories}
        categoryVisible={categoryVisible}
        setCategoryVisible={setCategoryVisible}
        categoryId={categoryId}
        serviceId={serviceId}
        onChangeCategory={onChangeCategory}
        onChangeService={onChangeService}
      />
    </>
  );
}
