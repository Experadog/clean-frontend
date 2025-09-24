"use client";

import Footer from "@/components/Footer/Footer";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname, useRouter } from "@/i18n/routing";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../../axios";
import type { FavoriteType } from "../../[slug]/types";
import CompanyCard from "../../cleaning-companies/components/CompanyCard/CompanyCard";
import Pagination from "../../cleaning-companies/components/Pagination/Pagination";
import { ServiceChildren } from "../../cleaning-companies/types";

type Locale = "ru" | "ky" | "en";

type CompanyItemType = {
  id: number;
  name: string;
  slug: string;
  logo?: string | null;
  background_photo?: string | null;
  services?: ServiceChildren[];
  certified_company?: boolean;
};

type CompaniesResponse = { count: number; results: CompanyItemType[] };

type CityDto = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  slug?: string;
};

type CitiesResponse = { results?: CityDto[] };

type ServiceDto = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  description_ru?: string;
  description_ky?: string;
  description_en?: string;
  slug?: string;
};

interface Props {
  initialCityId: number | null;
  initialCityName: string | null;
  selectedCityNames?: { ru: string | undefined; ky: string | undefined; en: string | undefined };
  initialCompanies: CompanyItemType[];
  initialCount: number;
  itemsPerPage: number;
  initialServiceId: number | null;
  initialServiceSlug?: string | null;
  initialCitySlug?: string | null;
}

const normalizeLocale = (l: string): Locale => (l.toLowerCase().split("-")[0] as Locale);

const slugify = (input?: string): string =>
  (input || "").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

const cityLabel = (c: CityDto, locale: Locale): string => {
  const byLocale =
    (locale === "ru" && c.name_ru) ||
    (locale === "ky" && c.name_ky) ||
    (locale === "en" && c.name_en);
  return (byLocale || c.name_ru || c.name_ky || c.name_en || c.name || "").trim();
};

const LOCALE_PREFIX_RE = /^\/(?:ru|ky|en)(?=\/|$)/;
const stripLeadingLocale = (p: string) => p.replace(LOCALE_PREFIX_RE, "");

export default function ServicesCompaniesClient({
  initialCityId,
  initialCityName,
  selectedCityNames,
  initialCompanies,
  initialCount,
  itemsPerPage,
  initialServiceId,
  initialServiceSlug,
  initialCitySlug,
}: Props) {
  const t = useTranslations();
  const currentLocale = normalizeLocale(useLocale());
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  // --- Состояние
  const [companies, setCompanies] = useState<CompanyItemType[]>(initialCompanies ?? []);
  const [serviceId] = useState<number | null>(initialServiceId);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();
  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  // --- Города (для дропдауна)
  const { data: citiesData = { results: [] as CityDto[] }, isLoading: citiesLoading, refetch: refetchCities } =
    useQuery<CitiesResponse>({
      queryKey: ["cities"],
      queryFn: async () => {
        const r = await api.get<CitiesResponse>("/directories/cities/");
        return r.data ?? {};
      },
      staleTime: 5 * 60 * 1000,
      enabled: cityIsOpen,
    });

  const cities = useMemo<CityDto[]>(
    () => (Array.isArray(citiesData.results) ? citiesData.results : []),
    [citiesData.results]
  );

  const resultsTopRef = useRef<HTMLDivElement | null>(null);
  const scrollToResultsTop = useCallback(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        resultsTopRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
        if (typeof window !== "undefined") window.scrollTo({ top: resultsTopRef.current?.offsetTop ?? 0 });
      }, 0);
    });
  }, []);

  useEffect(() => {
    if (cityIsOpen) refetchCities();
  }, [cityIsOpen, refetchCities]);

  const { data: servicesDict = [] } = useQuery<{ results: ServiceDto[] }, Error, ServiceDto[]>({
    queryKey: ["services-dict"],
    queryFn: async () => {
      const res = await api.get<{ results: ServiceDto[] }>("/directories/services-all/");
      return res.data;
    },
    select: (d) => (Array.isArray(d.results) ? d.results : []),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(serviceId),
  });

  useEffect(() => {
    if (!city?.id) return;

    const localized =
      selectedCityNames?.[currentLocale] ??
      initialCityName ??
      t("defaultCity");

    if (city.name !== localized || !city.slug) {
      const nextSlug = city.slug ?? (initialCitySlug || slugify(localized));

      setCity({ id: city.id, name: localized, slug: nextSlug });

      try {
        const raw = Cookies.get("selected_city");
        const prev = raw ? JSON.parse(raw) : {};
        Cookies.set(
          "selected_city",
          JSON.stringify({
            ...prev,
            id: city.id,
            name_ru: selectedCityNames?.ru ?? prev?.name_ru,
            name_ky: selectedCityNames?.ky ?? prev?.name_ky,
            name_en: selectedCityNames?.en ?? prev?.name_en,
            name: localized,
            slug: nextSlug,
          }),
          { path: "/", expires: 365 }
        );
      } catch { }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLocale, selectedCityNames, initialCityName, initialCitySlug, city?.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!city && initialCityId) {
      const localized = selectedCityNames?.[currentLocale] ?? initialCityName ?? t("defaultCity");
      setCity({ id: initialCityId, name: localized, slug: initialCitySlug || slugify(localized) });
      Cookies.set("selected_city", JSON.stringify({
        id: initialCityId,
        name_ru: selectedCityNames?.ru,
        name_ky: selectedCityNames?.ky,
        name_en: selectedCityNames?.en,
        name: localized,
        slug: initialCitySlug || slugify(localized),
      }), { path: "/", expires: 365 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, initialCityId, initialCityName, selectedCityNames, currentLocale, initialCitySlug]);

  const displayCityName = useMemo(() => {
    const byLocale =
      selectedCityNames?.[currentLocale] ??
      initialCityName ??
      t("defaultCity");

    if (city?.id) {
      const found = cities.find((c) => c.id === city.id);
      const fromDict = found ? cityLabel(found, currentLocale) : null;
      return (fromDict || byLocale || "").trim();
    }

    return (byLocale || "").trim();
  }, [city?.id, cities, currentLocale, selectedCityNames, initialCityName, t]);

  // go(): всегда передаём путь БЕЗ локали
  const go = useCallback((href: string) => {
    const safe = stripLeadingLocale(href);
    try { router.prefetch(safe); } catch { }
    router.replace(safe, { locale: currentLocale, scroll: true });
  }, [router, currentLocale]);

  const getCitySlugById = useCallback((id?: number | null): string | null => {
    if (id) {
      const dict = cities.find(ci => ci.id === id);
      if (dict?.slug) return slugify(dict.slug);
      if (city?.id === id && city?.slug) return slugify(city.slug);
    }

    if (!id && city?.slug) return slugify(city.slug);

    try {
      const raw = Cookies.get("selected_city");
      if (raw) {
        const parsed = JSON.parse(raw) as { slug?: string };
        if (parsed?.slug) return slugify(parsed.slug);
      }
    } catch { }

    if (initialCitySlug) return slugify(initialCitySlug);

    return null;
  }, [cities, city?.id, city?.slug, initialCitySlug]);

  const buildPrettyPath = useCallback(
    (pageZeroBased: number, override: { cityId?: number | null; citySlug?: string | null } = {}): string => {
      const base = `/all-cleaning-services`;

      const effCityId = override.cityId !== undefined ? override.cityId : (city?.id ?? initialCityId);
      const citySlug = override.citySlug ?? getCitySlugById(effCityId);

      const cookieServiceSlug =
        serviceId && typeof window !== "undefined"
          ? Cookies.get("pref_service_slug") || null
          : null;

      const dictService = serviceId ? servicesDict.find(s => s.id === serviceId) : undefined;
      const dictServiceSlug = dictService?.slug || slugify(
        dictService?.name_ru || dictService?.name_ky || dictService?.name_en || dictService?.name
      );

      const serviceSlug =
        cookieServiceSlug ||
        (initialServiceId && serviceId === initialServiceId ? (initialServiceSlug || null) : null) ||
        dictServiceSlug ||
        null;

      const pageSuffix = pageZeroBased > 0 ? `?page=${pageZeroBased + 1}` : "";

      if (!serviceSlug || !citySlug) {
        if (typeof window !== "undefined") {
          return `${window.location.pathname}${window.location.search ?? ""}`;
        }
        return `${base}${pageSuffix}`;
      }

      const seg = `/${serviceSlug}-v-gorode-${citySlug}`;
      return `${base}${seg}${pageSuffix}`;
    },
    [city?.id, initialCityId, getCitySlugById, serviceId, servicesDict, initialServiceId, initialServiceSlug]
  );

  const pushPretty = useCallback(
    (pageZeroBased: number, override?: { cityId?: number | null; citySlug?: string | null }, opts?: { scrollTop?: boolean }) => {
      const raw = buildPrettyPath(pageZeroBased, override);
      const safe = stripLeadingLocale(raw);
      try { router.prefetch(safe); } catch { }
      router.replace(safe, { locale: currentLocale, scroll: false });
      if (opts?.scrollTop) scrollToResultsTop();
    },
    [buildPrettyPath, router, currentLocale, scrollToResultsTop]
  );

  // --- Компании (фильтруем только по услуге)
  const isFirstLoadRef = useRef(true);
  useEffect(() => { isFirstLoadRef.current = false; }, []);
  const isInitialState =
    isFirstLoadRef.current &&
    currentPage === 0 &&
    !searchQuery.trim() &&
    (city?.id ?? initialCityId ?? null) === (initialCityId ?? null);

  const hasSeed = (initialCompanies?.length ?? 0) > 0 || (initialCount ?? 0) > 0;

  const { data: companiesData, dataUpdatedAt } = useQuery<
    { results: CompanyItemType[]; count: number },
    Error,
    { results: CompanyItemType[]; count: number },
    (string | number | null | undefined)[]
  >({
    queryKey: [
      "companies",
      serviceId,
      currentPage,
      city?.id ?? initialCityId ?? undefined,
      searchQuery || undefined,
      itemsPerPage,
    ],
    queryFn: async () => {
      const params: Record<string, unknown> = {
        city: city?.id ?? initialCityId ?? undefined,
        limit: itemsPerPage,
        offset: currentPage * itemsPerPage,
        search: searchQuery || undefined,
      };

      if (serviceId) params["services__service_id"] = serviceId;

      const res = await api.get<CompaniesResponse>("/companies/", { params });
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

    placeholderData: keepPreviousData,
    refetchOnMount: hasSeed ? false : "always",
    staleTime: hasSeed ? 30_000 : 0,
    refetchOnWindowFocus: false,
    enabled: true,
    ...(hasSeed
      ? {
        initialData: { results: initialCompanies, count: initialCount },
        initialDataUpdatedAt: Date.now(),
      }
      : {}),
  });

  useEffect(() => {
    if (companiesData?.results) {
      setCompanies(companiesData.results);
    } else if (isInitialState) {
      setCompanies(initialCompanies);
    }
  }, [companiesData, dataUpdatedAt, isInitialState, initialCompanies]);

  // --- Избранное
  const token = typeof window !== "undefined" ? Cookies.get("access_token") : null;
  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites", token],
    queryFn: async () => {
      if (!token) return [];
      const response = await api.get("/favorites/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.results;
    },
    enabled: Boolean(token),
    staleTime: 60_000,
    retry: false,
  });

  // --- Пагинация из URL
  useEffect(() => {
    const pageParam = searchParams?.get("page");
    if (pageParam) {
      const p = Math.max(0, Number(pageParam) - 1);
      if (!Number.isNaN(p) && p !== currentPage) setCurrentPage(p);
    } else if (currentPage !== 0) {
      setCurrentPage(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // --- Подстановка pretty-URL при маунте (если вдруг пришли без него)
  const prettyAppliedRef = useRef(false);
  useEffect(() => {
    if (prettyAppliedRef.current) return;
    if (!serviceId) return;

    const effectiveCityId = city?.id ?? initialCityId ?? null;
    if (!effectiveCityId) return;

    const alreadyPretty =
      typeof window !== "undefined" &&
      /\/all-cleaning-services\/.+-v-gorode-/.test(window.location.pathname);
    if (alreadyPretty) {
      prettyAppliedRef.current = true;
      return;
    }

    pushPretty(0, undefined, { scrollTop: true });
    Cookies.remove("pref_service_id", { path: "/" });
    Cookies.remove("pref_service_slug", { path: "/" });
    prettyAppliedRef.current = true;
  }, [serviceId, city?.id, initialCityId, pushPretty]);

  // --- Заголовки
  const serviceFromDict = useMemo(() => {
    if (!serviceId) return undefined;
    return servicesDict.find(s => s.id === serviceId);
  }, [servicesDict, serviceId]);

  const serviceName = useMemo(() => {
    if (!serviceFromDict) return "";
    switch (currentLocale) {
      case "ru": return serviceFromDict.name_ru ?? serviceFromDict.name ?? "";
      case "ky": return serviceFromDict.name_ky ?? serviceFromDict.name_ru ?? serviceFromDict.name ?? "";
      default: return serviceFromDict.name_en ?? serviceFromDict.name_ru ?? serviceFromDict.name ?? "";
    }
  }, [serviceFromDict, currentLocale]);

  const serviceDesc = useMemo(() => {
    if (!serviceFromDict) return "";
    switch (currentLocale) {
      case "ru": return serviceFromDict.description_ru ?? "";
      case "ky": return serviceFromDict.description_ky ?? "";
      default: return serviceFromDict.description_en ?? serviceFromDict.description_ru ?? "";
    }
  }, [serviceFromDict, currentLocale]);

  const pageTitle = serviceName
    ? (currentLocale === "ru" ? `${serviceName} в городе ${displayCityName}` :
      currentLocale === "ky" ? `${serviceName} ${displayCityName} шаарында` :
        `${serviceName} in ${displayCityName}`)
    : t("companyListPageTitle", { city: displayCityName });

  const pageDescription = (serviceDesc || serviceName) ||
    t("companyListPageDescription", { city: displayCityName });

  const changeLanguage = (locale: string) => {
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    const p = pathname;
    router.replace(p, { locale });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!city?.id) return;

    const current = `${window.location.pathname}${window.location.search ?? ""}`;
    const target = buildPrettyPath(currentPage, { cityId: city.id, citySlug: getCitySlugById(city.id) ?? undefined });

    const isPretty = /\/all-cleaning-services\/.+-v-gorode-/.test(current);
    const willBePretty = /\/all-cleaning-services\/.+-v-gorode-/.test(target);

    if (isPretty && !willBePretty) return;

    if (stripLeadingLocale(current) === stripLeadingLocale(target)) return;

    try { router.prefetch(target); } catch { }
    router.replace(target, { locale: currentLocale, scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id, currentPage, currentLocale]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const flag = sessionStorage.getItem("forceScrollTop");
      if (flag) {
        sessionStorage.removeItem("forceScrollTop");
        window.scrollTo({ top: 0 });
        scrollToResultsTop();
      }
    } catch { }
  }, [scrollToResultsTop]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prev = window.history.scrollRestoration;
    try { window.history.scrollRestoration = 'manual'; } catch { }
    window.scrollTo({ top: 0 });
    return () => {
      try { window.history.scrollRestoration = prev; } catch { }
    };
  }, []);

  // --- Пагинатор
  const handlePageChange = useCallback((p: number) => {
    setCurrentPage(p);
    pushPretty(p, undefined, { scrollTop: true });
  }, [pushPretty]);

  const noResults = (companies || []).length === 0;
  const uiCurrentPage = currentPage;

  return (
    <>
      <div className="container mx-auto desktop:p-2 tablet:pl-4 tablet:pr-5">
        <nav aria-label="breadcrumb" className="mt-4 mb-2">
          <ol className="flex flex-wrap items-center text-sm text-gray-500 gap-1">
            {/* Главная */}
            <li>
              <a
                href={`/${currentLocale}`}
                onClick={(e) => { e.preventDefault(); go(`/`); }}
                className="hover:text-blue-600 hover:underline"
              >
                {t("breadcrumbHome") ?? "Главная"}
              </a>
            </li>

            <li className="px-1">/</li>

            {/* Страница всех услуг */}
            <li>
              <a
                href={`/${currentLocale}/all-cleaning-services`}
                onClick={(e) => { e.preventDefault(); go(`/all-cleaning-services`); }}
                className="hover:text-blue-600 hover:underline"
              >
                {t("breadcrumbAllServices") ?? "Все услуги"}
              </a>
            </li>

            <li className="px-1">/</li>

            {/* Текущая услуга (без ссылки) */}
            <li
              className="text-gray-700 truncate max-w-[60vw]"
              title={serviceName || (t("service") as string)}
            >
              {serviceName || (t("service") as string)}
            </li>
          </ol>
        </nav>
        <div ref={resultsTopRef} />

        {/* JSON-LD для хлебных крошек */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: (t('breadcrumbHome') as string) || 'Главная',
                  item: `/${currentLocale}`
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: (t('breadcrumbAllServices') as string) || 'Страница всех услуг',
                  item: `/${currentLocale}/all-cleaning-services`
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: serviceName || (t('service') as string),
                  item: buildPrettyPath(currentPage)
                }
              ]
            })
          }}
        />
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
                  <Image
                    width={20}
                    height={20}
                    src={"/search_icon.svg"}
                    alt={"search_icon"}
                    className="w-5 h-5"
                    unoptimized
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Город / Язык */}
          <div className="flex items-center gap-2">
            {/* CITY DROPDOWN */}
            <div className="relative cursor-pointer z-20 w-8 tablet:block hidden">
              <button
                type="button"
                onClick={() => setCityIsOpen((v) => !v)}
                aria-expanded={cityIsOpen}
                className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center"
                title={displayCityName}
              >
                <Image width={19} height={14} className="w-[19px] h-[14px]" src="/geo_icon.svg" alt="select city" priority />
              </button>

              {cityIsOpen && (
                <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-12 left-[-100px] tablet:left-[-110px] tablet:right-auto w-[180px] border shadow-md max-h-64 overflow-y-auto">
                  {citiesLoading ? (
                    <li className="w-full px-3 py-2 text-sm text-[#6B6B6B]">Loading…</li>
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
                              const slug = c.slug || slugify(localized);
                              setCity({ id: c.id, name: localized, slug });
                              Cookies.set("selected_city", JSON.stringify({
                                id: c.id,
                                name_ru: c.name_ru,
                                name_ky: c.name_ky,
                                name_en: c.name_en,
                                name: c.name,
                                slug,
                              }), { path: "/", expires: 365 });

                              setCityIsOpen(false);
                              setCurrentPage(0);
                              pushPretty(0, { cityId: c.id, citySlug: slug });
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
                      onClick={() => {
                        setLanguageOpen(false);
                        changeLanguage(locale);
                      }}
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
          {t("searchResults")} {(companies || []).length}+
        </h3>

        {/* Сетка компаний */}
        <div className="w-full">
          <div className={`grid grid-cols-4 gap-4 justify-center tablet:grid-cols-2 mobile:grid-cols-1 tablet:w-full h-auto tablet:pt-5`}>
            {(companies || []).map((company) => (
              <CompanyCard
                key={company.id}
                id={company.id}
                name={company.name}
                logo={company.logo ?? ""}
                background_photo={company.background_photo ?? ""}
                services={company.services ?? []}
                slug={company.slug}
                certified_company={!!company.certified_company}
                favoritesData={favoritesData}
              />
            ))}

            {noResults && (
              <div className={`col-span-4 py-10 text-center text-gray-500`}>
                <h2 className="text-xl font-semibold mb-2">{t("notFound")}</h2>
                <p>{searchQuery.trim() ? t("noResultsSearch", { query: searchQuery }) : t("noResultsDefault")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Пагинация */}
        <div className="flex items-center justify-center">
          <Pagination
            totalPages={Math.max(1, Math.ceil((companiesData?.count ?? (isInitialState ? initialCount : 0)) / itemsPerPage))}
            currentPage={uiCurrentPage}
            onPageChange={handlePageChange}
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
              {t("companyListPageSeo", { city: displayCityName })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}