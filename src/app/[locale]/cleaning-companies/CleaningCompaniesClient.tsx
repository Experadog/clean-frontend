"use client";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery } from "@tanstack/react-query";
import Cookies from 'js-cookie';
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../axios";
import { FavoriteType } from "../[slug]/types";
import { getCityes } from "../account/api/api";
import CategoryItem from "./components/CategoryItem/CategoryItem";
import CategoryModal from "./components/CategoryModal/CategoryModal";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Pagination from "./components/Pagination/Pagination";
import { CategoryType, CompanyItemType, Locale } from "./types";

interface CleaningCompaniesClientProps {
  initialCityId: number | null;
  initialCityName: string | null;
}

export default function CleaningCompaniesClient({
  initialCityId,
  initialCityName,
}: CleaningCompaniesClientProps) {
  const t = useTranslations();
  const currentLocale = useLocale();
  const pathname = usePathname();
  const [companies, setCompanies] = useState<CompanyItemType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [categoryId, setCategory] = useState<number | null>(null);
  const [serviceId, setService] = useState<number | null>(null);
  const [categoryVisible, setCategoryVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openedCategoryId, setOpenedCategoryId] = useState<number | null>(null);
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (initialCityId && initialCityName) {
      if (!city || city.id !== initialCityId) {
        setCity({ id: initialCityId, name: initialCityName });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const cityRef = useRef<HTMLDivElement | null>(null);
  const languageRef = useRef<HTMLLIElement | null>(null);
  const itemsPerPage = 18;
  const cityId = city?.id;
  const isSearchActive = !!searchQuery.trim();
  const isFilterActive = !!categoryId || !!serviceId;
  const noResults = companies.length === 0;

  // Запрос городов
  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: () => getCityes(),
    select: (data) => data.data,
  });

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

  const getLocalizedName = useCallback(
    (node?: { name_ru?: string; name_ky?: string; name_en?: string }) => {
      if (!node) return "";
      switch (currentLocale) {
        case "ru":
          return node.name_ru ?? "";
        case "ky":
          return node.name_ky ?? "";
        default:
          return node.name_en ?? node.name_ru ?? "";
      }
    },
    [currentLocale]
  );

  const selectedCategoryName = useMemo(() => {
    if (!categories?.length) return null;

    if (serviceId) {
      for (const parent of categories) {
        const child = parent.children?.find((c) => c.id === serviceId);
        if (child) return getLocalizedName(child);
      }
    }

    if (categoryId) {
      const parent = categories.find((c) => c.id === categoryId);
      if (parent) return getLocalizedName(parent);
    }

    return null;
  }, [categories, serviceId, categoryId, getLocalizedName]);

  const byCategoryPhrase = useMemo(() => {
    switch (currentLocale) {
      case "ru":
        return "по категории";
      case "ky":
        return "категория боюнча";
      default:
        return "by category";
    }
  }, [currentLocale]);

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

  const changeLanguage = (locale: string) => {
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;

    let newPath = replaceLocaleInPath(pathname, locale as Locale);

    const host = window.location.hostname;
    const isLocalhost = host.includes("localhost");
    const subdomain = isLocalhost
      ? host.match(/^([^.]+)\.localhost$/)?.[1] ?? null
      : host.split(".").length > 2
        ? host.split(".")[0]
        : null;

    if (
      subdomain &&
      locale === DEFAULT_LOCALE &&
      !newPath.startsWith(`/${DEFAULT_LOCALE}`)
    ) {
      newPath = `/${DEFAULT_LOCALE}${newPath}`;
    }

    if (newPath === pathname) {
      window.location.reload();
      return;
    }

    window.location.href = newPath;
  };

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

  const cityName = city?.name || t("defaultCity");
  const pageTitle = t("companyListPageTitle", { city: cityName })
  const pageDescription = t("companyListPageDescription", { city: cityName })
  const seoBlockPlain = t("companyListPageSeo", { city: cityName });

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        <div className="tablet:hidden flex flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
          <h1 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
            {pageTitle}
          </h1>
          <p className="text-base text-[#404040] leading-6 text-center">
            {pageDescription}
          </p>
        </div>
        <div className="flex items-center gap-2 justify-between mt-4">
          <div className="relative flex justify-center shadow-xl w-full tablet:shadow rounded-[1000px] bg-white">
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
                  type="button"
                  className="w-12 h-12 tablet:w-8 tablet:h-8 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300"
                >
                  <Image width={20} height={20} src={"/search_icon.svg"} alt={"search_icon"} />
                </button>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* City dropdown — mobile only */}
            <div
              ref={cityRef}
              className="tablet:block relative cursor-pointer z-20 hidden w-8"
            >
              <button
                type="button"
                onClick={() => setCityIsOpen((v) => !v)}
                aria-expanded={cityIsOpen}
                className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center"
              >
                <Image
                  width={19}
                  height={14}
                  src="/geo_icon.svg"
                  alt="select city"
                  priority
                />
              </button>

              {cityIsOpen && (
                <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-12 left-[-75px] w-[150px] border shadow-md max-h-64 overflow-y-auto">
                  {(cities?.data?.results ?? []).map((item: { id: number; name: string }) => (
                    <li key={item.id} className="w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setCity({ id: item.id, name: item.name });
                          setCityIsOpen(false);
                        }}
                        className={`px-3 py-2 w-full text-left hover:bg-[#F3F3F3] cursor-pointer rounded-[10px] ${city?.id === item.id ? "bg-[#F3F3F3]" : "bg-white"
                          }`}
                      >
                        {item.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Language dropdown — mobile only */}
            <li
              ref={languageRef}
              onClick={() => setLanguageOpen(!languageIsOpen)}
              className="tablet:block relative cursor-pointer z-20 hidden w-8"
            >
              <div className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center">
                <Image width={19} height={14} src={`/${currentLocale}_language_icon.svg`} alt="lang" className="min-w-[19px] min-h-[14px]" priority />
              </div>
              {languageIsOpen && (
                <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-10 left-[-7px] w-[46px] border shadow-md">
                  {["ky", "ru", "en"].map((locale) => (
                    <li
                      key={locale}
                      onClick={() => changeLanguage(locale)}
                      className={`${currentLanguageLabel === languageMap[locale]
                        ? "bg-[#F3F3F3]"
                        : "bg-white"
                        } flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full rounded-[10px]`}
                    >
                      <div className="px-3 py-3">
                        <Icon
                          width={22}
                          height={16}
                          icon={`/${locale}_language_icon.svg`}
                          className="min-w-[22px] min-h-[16px]"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </div>
        </div>
        <div className="tablet:flex hidden flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
          <h1 className="text-4xl text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
            {pageTitle}
          </h1>
          <p className="text-base text-[#404040] leading-6 text-center">
            {pageDescription}
          </p>
        </div>
        <h3 className="text-base text-black-300 py-5 font-normal">
          {selectedCategoryName
            ? `${t("searchResults")} ${byCategoryPhrase} ${selectedCategoryName} ${companies.length}+`
            : `${t("searchResults")} ${companies.length}+`}
        </h3>
        <div className="hidden flex-col items-center tablet:flex gap-4">
          <button
            onClick={() => setCategoryVisible(true)}
            className="flex flex-row items-center justify-between gap-1 border px-4 py-2 w-[300px] rounded-[20px] hover:bg-gray-75 transition duration-300"
          >
            <p className="text-[20px] mobile:text-base">{t("categories")}</p>
            <span className="border rounded-full p-2 bg-white items-center min-w-6 min-h-6">
              <Icon icon="/setting_icon.svg" width={20} height={20} className="w-[20px] h-[20px]" />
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
                className="absolute right-[13px] top-[15px]"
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
        <div className="flex jusitfy-center pt-9 tablet:pt-7">
          {seoBlockPlain}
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
