"use client";

import Footer from "@/components/Footer/Footer";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname, useRouter } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../axios";
import type { FavoriteType } from "../[slug]/types";
import { getCityes } from "../account/api/api";
import CategoryItem from "./components/CategoryItem/CategoryItem";
import CategoryModal from "./components/CategoryModal/CategoryModal";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Pagination from "./components/Pagination/Pagination";
import { CategoryType, CompanyItemType, Locale } from "./types";

interface CleaningCompaniesClientProps {
  initialCityId: number | null;
  initialCityName: string | null;
  selectedCityNames?: { ru: string; ky: string; en: string };
  initialCategories: CategoryType[];
  initialCompanies: CompanyItemType[];
  initialCount: number;
  itemsPerPage: number;
  initialCategoryId?: number | null;
  initialServiceId?: number | null;
  initialSearchQuery?: string;
  initialPage?: number;
}

type CompaniesResponse = { count: number; results: CompanyItemType[] };

interface CitiesResponse {
  results?: CityDto[];
  count?: number;
  next?: string | null;
  previous?: string | null;
}

type CityDto = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
};

function slugify(input?: string): string {
  if (!input) return "";
  return input.toLowerCase().trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}

function catSlugById(categories: CategoryType[], id?: number | null): string | null {
  if (!id) return null;
  const parent = categories.find(c => c.id === id);
  if (!parent) return null;
  const name = parent.name_ru || parent.name_ky || parent.name_en || "";
  return slugify(name);
}

function subSlugById(categories: CategoryType[], id?: number | null): string | null {
  if (!id) return null;
  for (const p of categories) {
    const ch = p.children?.find(c => c.id === id);
    if (ch) {
      const name = ch.name_ru || ch.name_ky || ch.name_en || "";
      return slugify(name);
    }
  }
  return null;
}

function idsFromSlugs(
  categories: CategoryType[],
  cat?: string | null,
  sub?: string | null
): {
  categoryId: number | null;
  serviceId: number | null;
  openedCategoryId: number | null;
} {
  const norm = (v?: string | null) =>
    (v ?? "").toString().trim().toLowerCase();

  const rawCat = norm(cat);
  const rawSub = norm(sub);

  const isNum = (v: string) => /^\d+$/.test(v);
  const slug = (s: string) => s.toLowerCase().trim().replace(/\s+/g, "-").replace(/-+/g, "-");

  // 1) если sub — числовой id подкатегории
  if (rawSub && isNum(rawSub)) {
    const subId = Number(rawSub);
    for (const p of categories) {
      const ch = p.children?.find(c => c.id === subId);
      if (ch) return { categoryId: null, serviceId: ch.id, openedCategoryId: p.id };
    }
  }

  // 2) если cat — числовой id категории
  if (rawCat && isNum(rawCat)) {
    const catId = Number(rawCat);
    const p = categories.find(c => c.id === catId);
    if (p) return { categoryId: p.id, serviceId: null, openedCategoryId: p.id };
  }

  const catSlug = rawCat ? slug(rawCat) : "";
  const subSlug = rawSub ? slug(rawSub) : "";

  // 3) субкатегория по слугу
  if (subSlug) {
    for (const p of categories) {
      const ch = p.children?.find(c =>
        [c.name_ru, c.name_ky, c.name_en]
          .filter(Boolean)
          .some(n => slug(String(n)) === subSlug)
      );
      if (ch) return { categoryId: null, serviceId: ch.id, openedCategoryId: p.id };
    }
  }

  // 4) категория по слугу
  if (catSlug) {
    const p = categories.find(c =>
      [c.name_ru, c.name_ky, c.name_en]
        .filter(Boolean)
        .some(n => slug(String(n)) === catSlug)
    );
    if (p) return { categoryId: p.id, serviceId: null, openedCategoryId: p.id };
  }

  return { categoryId: null, serviceId: null, openedCategoryId: null };
}

const normalizeLocale = (l: string): Locale =>
  (l.toLowerCase().split("-")[0] as Locale);

const cityLabel = (c: CityDto, locale: Locale): string => {
  const byLocale =
    (locale === "ru" && c.name_ru) ||
    (locale === "ky" && c.name_ky) ||
    (locale === "en" && c.name_en);
  return (byLocale || c.name_ru || c.name_ky || c.name_en || c.name || "").trim();
};

export default function CleaningCompaniesClient({
  initialCityId,
  initialCityName,
  selectedCityNames,
  initialCategories,
  initialCompanies,
  initialCount,
  itemsPerPage,
  initialCategoryId = null,
  initialServiceId = null,
  initialSearchQuery = "",
  initialPage = 0,
}: CleaningCompaniesClientProps) {
  const t = useTranslations();
  const currentLocale = normalizeLocale(useLocale());
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [companies, setCompanies] = useState<CompanyItemType[]>(initialCompanies ?? []);
  const [categories] = useState<CategoryType[]>(initialCategories ?? []);
  const [categoryId, setCategory] = useState<number | null>(initialCategoryId);
  const [serviceId, setService] = useState<number | null>(initialServiceId);
  const [categoryVisible, setCategoryVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [openedCategoryId, setOpenedCategoryId] = useState<number | null>(null);
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();
  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLDivElement | null>(null);

  const EMPTY_CITIES: CityDto[] = [];

  const citiesQuery = useQuery<CitiesResponse, Error, CityDto[]>({
    queryKey: ["cities"],
    queryFn: async () => {
      const res = await getCityes();
      return res.data as CitiesResponse;
    },
    select: (data) =>
      Array.isArray(data?.results) ? (data.results as CityDto[]) : EMPTY_CITIES,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
    enabled:
      cityIsOpen ||
      !!(
        typeof window !== "undefined" &&
        (window as unknown as { __cities_prefetched__?: boolean })
          .__cities_prefetched__
      ),
  });

  const cities: CityDto[] = useMemo(() => {
    return Array.isArray(citiesQuery.data) ? citiesQuery.data : EMPTY_CITIES;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citiesQuery.data]);

  useEffect(() => {
    if (cities.length > 0 && typeof window !== "undefined") {
      (window as unknown as { __cities_prefetched__?: boolean }).__cities_prefetched__ = true;
    }
  }, [cities.length]);

  useEffect(() => {
    if (cityIsOpen) {
      citiesQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityIsOpen]);

  useEffect(() => {
    if (!openedCategoryId && initialServiceId && categories.length) {
      for (const p of categories) {
        if (p.children?.some(c => c.id === initialServiceId)) {
          setOpenedCategoryId(p.id);
          break;
        }
      }
    }
    if (!openedCategoryId && initialCategoryId) {
      setOpenedCategoryId(initialCategoryId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, initialServiceId, initialCategoryId]);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    const target = e.target as Node;
    if (languageRef.current && !languageRef.current.contains(target)) {
      setLanguageOpen(false);
    }
    if (cityRef.current && !cityRef.current.contains(target)) {
      setCityIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!city && initialCityId) {
      const localized =
        selectedCityNames?.[currentLocale] ??
        initialCityName ??
        t("defaultCity");
      setCity({ id: initialCityId, name: localized });
      Cookies.set("selected_city", JSON.stringify({ id: initialCityId, name: localized }), {
        path: "/",
        expires: 365,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, initialCityId, initialCityName, selectedCityNames, currentLocale]);

  const displayCityName = useMemo(() => {
    if (city?.id) {
      const found = cities.find((c) => c.id === city.id);
      const fromDict = found ? cityLabel(found, currentLocale) : null;
      const fallback =
        city?.name ||
        selectedCityNames?.[currentLocale] ||
        initialCityName ||
        t("defaultCity");
      return (fromDict || fallback || "").trim();
    }
    return (initialCityName || t("defaultCity")).trim();
  }, [city?.id, cities, currentLocale, city?.name, selectedCityNames, initialCityName, t]);

  const updateQuery = useCallback((patch: Record<string, string | number | null | undefined>) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "") params.delete(k);
      else params.set(k, String(v));
    });
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [router, pathname, searchParams]);

  useEffect(() => {
    if (city?.id && displayCityName) {
      Cookies.set("selected_city", JSON.stringify({ id: city.id, name: displayCityName }), {
        path: "/",
        expires: 365,
      });
      updateQuery({ city: slugify(displayCityName), page: 0 });
    }
  }, [city?.id, displayCityName, updateQuery]);

  const cityId = city?.id ?? initialCityId ?? undefined;

  const queryClient = useQueryClient();
  const isFirstLoadRef = useRef(true);
  useEffect(() => {
    isFirstLoadRef.current = false;
  }, []);

  const isSearchActive = !!searchQuery.trim();
  const isFilterActive = !!categoryId || !!serviceId;

  const isInitialState =
    isFirstLoadRef.current &&
    currentPage === 0 &&
    !isSearchActive &&
    !categoryId &&
    !serviceId &&
    (cityId ?? null) === (initialCityId ?? null);

  const hasSeed = (initialCompanies?.length ?? 0) > 0 || (initialCount ?? 0) > 0;

  /**
   * === НОВОЕ ===
   * Если в URL указан фильтр (category/subcategory), но он неразрешим по дереву категорий,
   * считаем, что результат должен быть ПУСТЫМ и запрос к API не выполняем.
   */
  const rawCatParam = searchParams?.get("category") || null;
  const rawSubParam = searchParams?.get("subcategory") || null;

  const parsedFromUrl = useMemo(
    () => idsFromSlugs(categories, rawCatParam, rawSubParam),
    [categories, rawCatParam, rawSubParam]
  );

  const hasAnyFilterInUrl = !!(rawCatParam || rawSubParam);
  const hasResolvableFilter = !!(parsedFromUrl.categoryId || parsedFromUrl.serviceId);
  const noMatchFilter = hasAnyFilterInUrl && !hasResolvableFilter;

  useEffect(() => {
    if (noMatchFilter) {
      setCompanies([]);
      setCurrentPage(0);
    }
  }, [noMatchFilter]);

  const { data: companiesData, dataUpdatedAt } = useQuery<
    { results: CompanyItemType[]; count: number },
    Error,
    { results: CompanyItemType[]; count: number },
    (string | number | null | undefined)[]
  >({
    queryKey: [
      "companies",
      categoryId,
      serviceId,
      currentPage,
      cityId,
      searchQuery || undefined,
      itemsPerPage,
    ],
    queryFn: async () => {
      const res = await api.get<CompaniesResponse>("/companies/", {
        params: {
          city: cityId,
          category_id: categoryId || serviceId || undefined,
          limit: itemsPerPage,
          offset: currentPage * itemsPerPage,
          search: searchQuery || undefined,
        },
      });
      const raw = res.data;
      const results: CompanyItemType[] = Array.isArray(raw?.results) ? raw.results : [];
      const count =
        typeof raw?.count === "number"
          ? raw.count
          : Array.isArray(raw?.results)
            ? raw.results.length
            : 0;
      return { results, count };
    },

    initialData: hasSeed ? { results: initialCompanies, count: initialCount } : undefined,
    initialDataUpdatedAt: hasSeed ? Date.now() : undefined,
    refetchOnMount: hasSeed ? false : "always",
    staleTime: hasSeed ? 30_000 : 0,
    refetchOnWindowFocus: false,

    // КЛЮЧЕВОЕ: не шлём запрос, если фильтр в URL неразрешим
    enabled: !noMatchFilter,
  });

  useEffect(() => {
    if (noMatchFilter) {
      setCompanies([]);
      return;
    }
    if (companiesData?.results) {
      setCompanies(companiesData.results);
    } else if (isInitialState) {
      setCompanies(initialCompanies);
    }
  }, [companiesData, dataUpdatedAt, isInitialState, initialCompanies, noMatchFilter]);

  const paginatedData = useMemo(() => companies || [], [companies]);
  const noResults = paginatedData.length === 0;

  // --- Избранное ---
  const token = typeof window !== "undefined" ? Cookies.get("access_token") : null;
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
    staleTime: 60_000,
  });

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

  const findParentIdByChild = useCallback((childId: number | null | undefined): number | null => {
    if (!childId) return null;
    for (const parent of categories) {
      if (parent.children?.some((c) => c.id === childId)) return parent.id;
    }
    return null;
  }, [categories]);

  useEffect(() => {
    const catParam = searchParams?.get("category") || null;
    const subParam = searchParams?.get("subcategory") || null;
    const pageParam = searchParams?.get("page");

    const { categoryId: catId, serviceId: subId, openedCategoryId: openId } =
      idsFromSlugs(categories, catParam, subParam);

    if (subParam && subId && subId !== serviceId) {
      setService(subId);
      setCategory(null);
      setCurrentPage(pageParam ? Math.max(0, Number(pageParam)) : 0);
      setOpenedCategoryId(openId);
      return;
    }

    if (catParam && catId && catId !== categoryId) {
      setCategory(catId);
      setService(null);
      setCurrentPage(pageParam ? Math.max(0, Number(pageParam)) : 0);
      setOpenedCategoryId(openId);
      return;
    }

    if (!catParam && !subParam && openedCategoryId !== null) {
      setOpenedCategoryId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, categories]);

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
    if (subdomain && locale === DEFAULT_LOCALE && !newPath.startsWith(`/${DEFAULT_LOCALE}`)) {
      newPath = `/${DEFAULT_LOCALE}${newPath}`;
    }
    if (newPath === pathname) {
      window.location.reload();
      return;
    }
    window.location.href = newPath;
  };

  const onChangeService = (value: number) => {
    const v = Number(value);
    setService(v);
    setCurrentPage(0);
    if (typeof window !== "undefined") Cookies.set("categoryId", String(v));
    setCategory(null);

    const subSlug = subSlugById(categories, v);
    const citySlug = slugify(displayCityName);
    updateQuery({ subcategory: subSlug || null, category: null, page: 0, city: citySlug || null });

    setOpenedCategoryId(findParentIdByChild(v));
  };

  const onChangeCategory = (id: number) => {
    setCategory(id);
    setService(null);
    setCurrentPage(0);

    const catSlug = catSlugById(categories, id);
    const citySlug = slugify(displayCityName);
    updateQuery({ category: catSlug || null, subcategory: null, page: 0, city: citySlug || null });

    setOpenedCategoryId(id);
  };

  const onResetFilter = () => {
    setService(null);
    setCategory(null);
    setOpenedCategoryId(null);
    setCurrentPage(0);
    setSearchQuery("");
    if (typeof window !== "undefined") Cookies.remove("categoryId");
    queryClient.invalidateQueries({ queryKey: ["companies"], exact: false });
    updateQuery({ category: null, subcategory: null, q: null, page: 0 });
  };

  const totalPages = useMemo(() => {
    if (noMatchFilter) return 1; // пустой результат из-за несуществующей услуги
    const countFromQuery = companiesData?.count;
    const base =
      typeof countFromQuery === "number" ? countFromQuery : isInitialState ? initialCount : 0;
    return Math.max(1, Math.ceil((base || 0) / itemsPerPage));
  }, [noMatchFilter, companiesData, itemsPerPage, isInitialState, initialCount]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages - 1) {
      setCurrentPage(Math.max(0, totalPages - 1));
    }
  }, [totalPages, currentPage]);

  const handlePageChange = useCallback((p: number) => {
    setCurrentPage(p);
    const citySlug = slugify(displayCityName);
    const catSlug = catSlugById(categories, categoryId);
    const subSlug = subSlugById(categories, serviceId);
    updateQuery({
      page: p,
      city: citySlug || null,
      category: catSlug || null,
      subcategory: subSlug || null,
      q: searchQuery || null
    });
  }, [updateQuery, displayCityName, categories, categoryId, serviceId, searchQuery]);

  const pageTitle = t("companyListPageTitle", { city: displayCityName });
  const pageDescription = t("companyListPageDescription", { city: displayCityName });
  const seoBlockPlain = t("companyListPageSeo", { city: displayCityName });

  const uiCurrentPage = currentPage;

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        {/* Hero (desktop) */}
        <div className="tablet:hidden flex flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
          <h1 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
            {pageTitle}
          </h1>
          <p className="text-base text-[#404040] leading-6 text-center">{pageDescription}</p>
        </div>

        {/* Поиск + Язык/Город */}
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
                <button type="button" className="w-12 h-12 tablet:w-8 tablet:h-8 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300">
                  <Image width={20} height={20} src={"/search_icon.svg"} alt={"search_icon"} unoptimized />
                </button>
              </div>
            </div>
          </div>

          {/* Город / Язык */}
          <div className="flex items-center gap-2">
            {/* CITY DROPDOWN — виден и на мобиле, и на десктопе */}
            <div ref={cityRef} className="relative cursor-pointer z-20 w-8 tablet:block hidden">
              <button
                type="button"
                onClick={() => setCityIsOpen((v) => !v)}
                aria-expanded={cityIsOpen}
                className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center"
                title={displayCityName}
              >
                <Image width={19} height={14} className="w-[19px] h-[14px]" src="/geo_icon.svg" alt="select city" priority unoptimized />
              </button>

              {cityIsOpen && (
                <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-12 left-[-100px] tablet:left-[-110px] tablet:right-auto w-[180px] border shadow-md max-h-64 overflow-y-auto">
                  {citiesQuery.isLoading || citiesQuery.isFetching && !citiesQuery.isFetched ? (
                    <li className="w-full px-3 py-2 text-sm text-[#6B6B6B]">Loading…</li>
                  ) : citiesQuery.isError ? (
                    <li className="w-full px-3 py-2 text-sm text-red-600">Failed to load</li>
                  ) : cities.length === 0 ? (
                    <li className="w-full px-3 py-2 text-sm text-[#6B6B6B]">
                      {t("notFound")}
                    </li>
                  ) : (
                    cities.map((c) => {
                      const text = cityLabel(c, currentLocale);
                      const active = city?.id === c.id;
                      return (
                        <li key={c.id} className="w-full">
                          <button
                            type="button"
                            onClick={() => {
                              const localized = cityLabel(c, currentLocale);
                              setCity({ id: c.id, name: localized });
                              Cookies.set("selected_city", JSON.stringify({ id: c.id, name: localized }), {
                                path: "/",
                                expires: 365,
                              });
                              setCityIsOpen(false);
                              setCurrentPage(0);
                            }}
                            className={`px-3 py-2 w-full text-left hover:bg-[#F3F3F3] cursor-pointer rounded-[10px] ${active ? "bg-[#F3F3F3] font-medium" : "bg-white"}`}
                            title={text}
                          >
                            {text}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              )}
            </div>

            {/* LANGUAGE DROPDOWN — tablet only */}
            <li
              ref={languageRef}
              onClick={() => setLanguageOpen(!languageIsOpen)}
              className="tablet:block relative cursor-pointer z-20 hidden w-8"
            >
              <div className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center">
                <Image width={19} height={14} src={`/${currentLocale}_language_icon.svg`} alt="lang" className="min-w-[19px] min-h-[14px]" priority unoptimized />
              </div>
              {languageIsOpen && (
                <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-10 left-[-7px] w-[46px] border shadow-md">
                  {["ky", "ru", "en"].map((locale) => (
                    <li
                      key={locale}
                      onClick={() => changeLanguage(locale)}
                      className={`${currentLanguageLabel === languageMap[locale] ? "bg-[#F3F3F3]" : "bg-white"} flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full rounded-[10px]`}
                    >
                      <div className="px-3 py-3">
                        <Icon width={22} height={16} icon={`/${locale}_language_icon.svg`} className="min-w-[22px] min-h-[16px]" />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </div>
        </div>

        {/* Hero (tablet) */}
        <div className="tablet:flex hidden flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
          <h1 className="text-4xl text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
            {pageTitle}
          </h1>
          <p className="text-base text-[#404040] leading-6 text-center">{pageDescription}</p>
        </div>

        {/* Заголовок результатов */}
        <h3 className="text-base text-black-300 py-5 font-normal">
          {selectedCategoryName
            ? `${t("searchResults")} ${byCategoryPhrase} ${selectedCategoryName} ${companies.length}+`
            : `${t("searchResults")} ${companies.length}+`}
        </h3>

        {/* Панель фильтров (tablet) */}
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

          <button
            onClick={onResetFilter}
            className="bg-blue-100 rounded-[20px] py-4 px-5 text-sm text-normal text-white w-[300px] hover:bg-blue-300 transition duration-300"
          >
            {t("resetFilter")}
          </button>
        </div>

        <div className="flex flex-row tablet:flex-col gap-6">
          {/* Левая колонка (desktop) */}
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
              <Icon width={24} height={24} icon="/account_search_icon.svg" className="absolute right-[13px] top-[15px]" />
            </div>

            <span className="flex flex-row justify-between py-5">
              <h3 className="text-black-100 text-xl font-normal text-[20px]">{t("categories")}</h3>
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

          {/* Сетка компаний */}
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
                      <p>{t("noResultsSearch", { query: searchQuery })}</p>
                    </>
                  ) : isFilterActive || noMatchFilter ? (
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

        {/* Пагинация */}
        <div className="flex items-center justify-center">
          <Pagination
            totalPages={Math.max(1, Math.ceil((companiesData?.count ?? (isInitialState ? initialCount : 0)) / itemsPerPage))}
            currentPage={uiCurrentPage}
            onPageChange={handlePageChange}
            activeTab={0}
          />
        </div>

        {/* SEO-блок */}
        <div className="flex flex-col items-center pt-9 tablet:pt-7">
          <button
            type="button"
            onClick={() => setFaqOpen((prev) => !prev)}
            className="text-lg font-medium text-blue-600 hover:underline focus:outline-none"
          >
            {t("frequentlyAskedQuestions")}
          </button>

          {faqOpen && (
            <div className="mt-4 max-w-4xl w-full text-center">
              {seoBlockPlain}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Модалка категорий (tablet) */}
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