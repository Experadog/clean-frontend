"use client";

import Footer from "@/components/Footer/Footer";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname, useRouter } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { CategoryChildren, CategoryType, CompanyItemType, Locale } from "./types";

const clearServiceMemory = () => {
  ["pref_service_id", "pref_service_slug", "pref_category_id", "pref_category_slug", "categoryId"]
    .forEach(k => { try { Cookies.remove(k, { path: "/" }); } catch { } });
};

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
  initialCitySlug?: string | null;
  initialServiceFromCookie?: boolean;
  initialServiceSlug?: string | null;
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
  slug?: string;
};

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

type FiltersOverride = {
  categoryId?: number | null;
  serviceId?: number | null;
  cityId?: number | null;
  citySlug?: string | null;
};

function slugify(input?: string): string {
  if (!input) return "";
  return input.toLowerCase().trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}

function catSlugById(categories: CategoryType[], id?: number | null): string | null {
  if (!id) return null;
  const parent = categories.find((c) => c.id === id);
  if (!parent) return null;
  const base = parent.slug || parent.name_ru || parent.name_ky || parent.name_en || "";
  return slugify(base);
}

function subSlugById(categories: CategoryType[], id?: number | null): string | null {
  if (!id) return null;
  for (const p of categories) {
    const ch = p.children?.find((c) => c.id === id);
    if (ch) {
      const base = ch.slug || ch.name_ru || ch.name_ky || ch.name_en || "";
      return slugify(base);
    }
  }
  return null;
}

const normalizeLocale = (l: string): Locale => (l.toLowerCase().split("-")[0] as Locale);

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
  initialCitySlug = null,
  selectedCityNames,
  initialCategories,
  initialCompanies,
  initialCount,
  itemsPerPage,
  initialCategoryId = null,
  initialServiceId = null,
  initialServiceSlug = null,
  initialSearchQuery = "",
  initialPage = 0,
  initialServiceFromCookie = false,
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
  const [suppressCategoryUI, setSuppressCategoryUI] = useState<boolean>(initialServiceFromCookie);
  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();
  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const prettyAppliedRef = useRef(false);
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

  const { data: servicesDict = [] } = useQuery<
    { results: ServiceDto[] },
    Error,
    ServiceDto[]
  >({
    queryKey: ["services-dict"],
    queryFn: async () => {
      const res = await api.get<{ results: ServiceDto[] }>("/directories/services/");
      return res.data;
    },
    select: (d) => (Array.isArray(d.results) ? d.results : []),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(initialServiceId || serviceId), // грузим только когда услуга реально нужна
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
    if (serviceId !== initialServiceId) setSuppressCategoryUI(false);
  }, [serviceId, initialServiceId]);

  useEffect(() => {
    if (suppressCategoryUI) return; // НОВОЕ — важная защита
    if (!openedCategoryId && initialServiceId && categories.length) {
      for (const p of categories) {
        if (p.children?.some((c) => c.id === initialServiceId)) {
          setOpenedCategoryId(p.id);
          break;
        }
      }
    }
    if (!openedCategoryId && initialCategoryId) {
      setOpenedCategoryId(initialCategoryId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, initialServiceId, initialCategoryId, suppressCategoryUI]);

  useEffect(() => {
    if (cityIsOpen) {
      citiesQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityIsOpen]);

  useEffect(() => {
    if (!openedCategoryId && initialServiceId && categories.length) {
      for (const p of categories) {
        if (p.children?.some((c) => c.id === initialServiceId)) {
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

  const parentIdOf = useCallback((id: number | null | undefined): number | null => {
    if (!id) return null;
    for (const p of categories) {
      if (p.children?.some((c) => c.id === id)) return p.id;
      if (p.id === id) return p.id;
    }
    return null;
  }, [categories]);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (initialServiceId) {
      Cookies.remove("pref_service_id", { path: "/" });
    }
  }, [initialServiceId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const v1 = Cookies.get("pref_service_id");
    if (v1) Cookies.remove("pref_service_id", { path: "/" });

    // const v2 = Cookies.get("pref_category_id");
    // if (v2) Cookies.remove("pref_category_id", { path: "/" });

    const v3 = Cookies.get("categoryId"); // вдруг где-то раньше писали
    if (v3) Cookies.remove("categoryId", { path: "/" });
  }, []);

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

  const getCitySlugById = useCallback(
    (id?: number | null): string | null => {
      if (!id) return null;

      if (city?.id === id && city?.slug) {
        return slugify(city.slug);
      }

      const dict = cities.find((ci) => ci.id === id);
      if (dict?.slug) return slugify(dict.slug);

      if (id === initialCityId && initialCitySlug) return slugify(initialCitySlug);

      try {
        const raw = Cookies.get("selected_city");
        if (raw) {
          const parsed = JSON.parse(raw) as { slug?: string };
          if (parsed?.slug) return slugify(parsed.slug);
        }
      } catch {
      }

      return slugify(displayCityName) || null;
    },
    [city?.id, city?.slug, cities, initialCityId, initialCitySlug, displayCityName]
  );

  const buildPrettyPath = useCallback(
    (pageZeroBased: number, override: FiltersOverride = {}): string => {
      const base = `/${currentLocale}/cleaning-companies`;

      const effCategoryId =
        override.categoryId !== undefined ? override.categoryId : categoryId;
      const effServiceId =
        override.serviceId !== undefined ? override.serviceId : serviceId;
      const effCityId =
        override.cityId !== undefined ? override.cityId : (city?.id ?? initialCityId);

      const citySlug = override.citySlug ?? getCitySlugById(effCityId);

      const cookieServiceSlug =
        effServiceId && typeof window !== "undefined"
          ? Cookies.get("pref_service_slug") || null
          : null;

      const cookieCategorySlug =
        effCategoryId && typeof window !== "undefined"
          ? Cookies.get("pref_category_slug") || null
          : null;

      const isChild =
        !!effCategoryId &&
        categories.some(p => p.children?.some(c => c.id === effCategoryId));

      if (effServiceId) {
        const dictService = effServiceId
          ? servicesDict.find(s => s.id === effServiceId)
          : undefined;

        const dictServiceSlug =
          dictService?.slug ||
          (dictService
            ? slugify(
              dictService.name_ru ||
              dictService.name_ky ||
              dictService.name_en ||
              dictService.name || ""
            )
            : null);

        const serviceSlug =
          (cookieServiceSlug) ||
          ((initialServiceId !== null && effServiceId === initialServiceId) ? initialServiceSlug : null) ||
          dictServiceSlug ||
          null;

        const seg = citySlug && serviceSlug
          ? `/${serviceSlug}-v-gorode-${citySlug}`
          : "/";

        const pageSuffix = pageZeroBased > 0 ? `?page=${pageZeroBased + 1}` : "";
        return `${base}${seg}${pageSuffix}`;
      }

      const sub = isChild
        ? (subSlugById(categories, effCategoryId) || cookieCategorySlug)
        : null;

      const cat = !isChild
        ? catSlugById(categories, effCategoryId)
        : null;

      const seg = citySlug && (sub || cat)
        ? `/${(sub || cat)!}-v-gorode-${citySlug}`
        : "/";

      const pageSuffix = pageZeroBased > 0 ? `?page=${pageZeroBased + 1}` : "";
      return `${base}${seg}${pageSuffix}`;
    },
    [currentLocale, categoryId, serviceId, city?.id, initialCityId, getCitySlugById, categories, servicesDict, initialServiceId, initialServiceSlug]
  );

  const pushPretty = useCallback(
    (pageZeroBased: number, override?: FiltersOverride) => {
      const url = buildPrettyPath(pageZeroBased, override);
      if (typeof window !== "undefined" && window.history?.replaceState) {
        window.history.replaceState(null, "", url);
      } else {
        router.replace(url, { scroll: false });
      }
    },
    [buildPrettyPath, router]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const v = Cookies.get("pref_service_id");
    if (v) Cookies.remove("pref_service_id", { path: "/" });
  }, []);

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
      categoryId,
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

      if (serviceId) {
        params["services__service_id"] = serviceId;
      } else if (categoryId) {
        params["category_id"] = categoryId;
      }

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

  const paginatedData = useMemo(() => companies || [], [companies]);
  const noResults = paginatedData.length === 0;

  // --- Избранное ---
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

  const getLocalizedDesc = useCallback((node?: CategoryChildren) => {
    if (!node) return "";
    switch (currentLocale) {
      case "ru": return node.description_ru ?? "";
      case "ky": return node.description_ky ?? "";
      default: return node.description_en ?? node.description_ru ?? "";
    }
  }, [currentLocale]);

  const getServiceLocalizedName = useCallback((s?: ServiceDto) => {
    if (!s) return "";
    switch (currentLocale) {
      case "ru": return s.name_ru ?? s.name ?? "";
      case "ky": return s.name_ky ?? s.name_ru ?? s.name ?? "";
      default: return s.name_en ?? s.name_ru ?? s.name ?? "";
    }
  }, [currentLocale]);

  const getServiceLocalizedDesc = useCallback((s?: ServiceDto) => {
    if (!s) return "";
    switch (currentLocale) {
      case "ru": return s.description_ru ?? "";
      case "ky": return s.description_ky ?? "";
      default: return s.description_en ?? s.description_ru ?? "";
    }
  }, [currentLocale]);

  const findParentIdByChild = useCallback((childId: number | null | undefined): number | null => {
    if (!childId) return null;
    for (const parent of categories) {
      if (parent.children?.some((c) => c.id === childId)) return parent.id;
    }
    return null;
  }, [categories]);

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

  useEffect(() => {
    if (!categories.length) return;
    if (openedCategoryId) return;

    const tryOpen = (id: number | null | undefined) => {
      const parent = parentIdOf(id ?? null);
      if (parent) {
        setOpenedCategoryId(parent);
        return true;
      }
      return false;
    };

    if (tryOpen(categoryId)) return;

    if (tryOpen(initialCategoryId)) return;

    tryOpen(initialServiceId);
  }, [categories, categoryId, initialCategoryId, initialServiceId, openedCategoryId, parentIdOf]);

  useEffect(() => {
    if (prettyAppliedRef.current) return;
    if (!categories.length) return;
    if (typeof window === "undefined") return;

    const raw = Cookies.get("pref_category_id");
    if (!raw) return;

    Cookies.remove("pref_category_id", { path: "/" }); // одноразовая
    const id = Number(raw);
    if (Number.isNaN(id)) return;

    const isParent = categories.some(p => p.id === id);
    const parentByChild = categories.find(p => p.children?.some(c => c.id === id));

    if (isParent) {
      setCategory(id);
      setService(null);
      setOpenedCategoryId(id);
      pushPretty(0, { categoryId: id, serviceId: null });
    } else if (parentByChild) {
      setCategory(id);          // id подкатегории
      setService(null);
      setOpenedCategoryId(parentByChild.id);
      pushPretty(0, { categoryId: id, serviceId: null });
    }

    clearServiceMemory();       // в т.ч. pref_category_slug
    prettyAppliedRef.current = true;
  }, [categories, pushPretty]);

  useEffect(() => {
    if (prettyAppliedRef.current) return;

    if (!categories.length) return;

    const selectedServiceId = serviceId ?? initialServiceId ?? null;
    if (!selectedServiceId) return;

    const effectiveCityId = city?.id ?? initialCityId ?? null;
    if (!effectiveCityId) return;

    const alreadyPretty =
      typeof window !== "undefined" &&
      /\/cleaning-companies\/.+-v-gorode-/.test(window.location.pathname);
    if (alreadyPretty) {
      prettyAppliedRef.current = true;
      return;
    }

    const parent = findParentIdByChild(selectedServiceId);
    if (parent) setOpenedCategoryId(parent);

    pushPretty(0, { serviceId: selectedServiceId, categoryId: null });

    clearServiceMemory();

    prettyAppliedRef.current = true;
  }, [
    categories.length,
    serviceId,
    initialServiceId,
    city?.id,
    initialCityId,
    pushPretty,
    findParentIdByChild,
  ]);

  const effectiveServiceId = serviceId ?? initialServiceId ?? null;

  const serviceFromDict = useMemo(() => {
    if (!effectiveServiceId) return undefined;
    return servicesDict.find(s => s.id === effectiveServiceId);
  }, [servicesDict, effectiveServiceId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isPretty = /\/cleaning-companies\/.+-v-gorode-[^/?#]+$/.test(window.location.pathname);
    if (!isPretty) clearServiceMemory();
  }, []);

  const selectedCategoryName = useMemo(() => {
    if (suppressCategoryUI) return null;
    if (!categories?.length && !serviceFromDict) return null;

    if (categoryId) {
      const parent = categories.find((c) => c.id === categoryId);
      if (parent) return getLocalizedName(parent);
      for (const p of categories) {
        const child = p.children?.find((c) => c.id === categoryId);
        if (child) return getLocalizedName(child);
      }
    }

    if (serviceId || initialServiceId) {
      for (const parent of categories) {
        const child = parent.children?.find((c) => c.id === (serviceId ?? initialServiceId));
        if (child) return getLocalizedName(child);
      }
      // Фолбэк: услуга не найдена среди children — берём из /directories/services/
      const name = getServiceLocalizedName(serviceFromDict);
      return name || null;
    }

    return null;
  }, [
    categories,
    serviceId,
    initialServiceId,
    categoryId,
    getLocalizedName,
    suppressCategoryUI,
    serviceFromDict,
    getServiceLocalizedName
  ]);

  const titleSubjectName = useMemo(() => {
    if (!categories?.length && !serviceFromDict) return null;

    if (serviceId || initialServiceId) {
      for (const p of categories) {
        const ch = p.children?.find(c => c.id === (serviceId ?? initialServiceId));
        if (ch) return getLocalizedName(ch);
      }
      const name = getServiceLocalizedName(serviceFromDict);
      if (name) return name;
    }

    if (categoryId) {
      const parent = categories.find(c => c.id === categoryId);
      if (parent) return getLocalizedName(parent);
      for (const p of categories) {
        const ch = p.children?.find(c => c.id === categoryId);
        if (ch) return getLocalizedName(ch);
      }
    }

    return null;
  }, [
    categories,
    serviceId,
    initialServiceId,
    categoryId,
    getLocalizedName,
    serviceFromDict,
    getServiceLocalizedName
  ]);

  const descriptionSubjectText = useMemo(() => {
    if (!categories?.length && !serviceFromDict) return null;

    if (serviceId || initialServiceId) {
      for (const p of categories) {
        const ch = p.children?.find(c => c.id === (serviceId ?? initialServiceId));
        if (ch) {
          const d = getLocalizedDesc(ch);
          return d?.trim() ? d : getLocalizedName(ch);
        }
      }
      const d = getServiceLocalizedDesc(serviceFromDict);
      if (d?.trim()) return d;
      const name = getServiceLocalizedName(serviceFromDict);
      return name || null;
    }

    if (categoryId) {
      const parent = categories.find(c => c.id === categoryId);
      if (parent) {
        const d = getLocalizedDesc(parent);
        return d?.trim() ? d : getLocalizedName(parent);
      }
      for (const p of categories) {
        const ch = p.children?.find(c => c.id === categoryId);
        if (ch) {
          const d = getLocalizedDesc(ch);
          return d?.trim() ? d : getLocalizedName(ch);
        }
      }
    }

    return null;
  }, [
    categories,
    serviceId,
    initialServiceId,
    categoryId,
    getLocalizedDesc,
    getLocalizedName,
    serviceFromDict,
    getServiceLocalizedDesc,
    getServiceLocalizedName
  ]);

  const composeTitle = useCallback((subject: string, locale: Locale, city: string) => {
    switch (locale) {
      case "ru": return `${subject} в городе ${city}`;
      case "ky": return `${subject} ${city} шаарында`;
      default: return `${subject} in ${city}`;
    }
  }, []);

  const composeDescription = useCallback((subject: string, locale: Locale) => {
    switch (locale) {
      case "ru":
        return `${subject}`;
      case "ky":
        return `${subject}`;
      default:
        return `${subject}`;
    }
  }, []);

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

  const onChangeSubcategory = (value: number) => {
    const v = Number(value);
    setCategory(v);
    setService(null);
    setCurrentPage(0);
    setOpenedCategoryId(findParentIdByChild(v));
    pushPretty(0, { categoryId: v, serviceId: null });
  };

  const onChangeCategory = (id: number) => {
    setCategory(id);
    setService(null);
    setCurrentPage(0);
    // setOpenedCategoryId(id);
    pushPretty(0, { categoryId: id, serviceId: null });
  };

  const onResetFilter = () => {
    setService(null);
    setCategory(null);
    setOpenedCategoryId(null);
    setCurrentPage(0);
    setSearchQuery("");

    clearServiceMemory();

    queryClient.invalidateQueries({ queryKey: ["companies"], exact: false });

    const base = `/${currentLocale}/cleaning-companies`;
    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState(null, "", base);
    } else {
      router.replace(base, { scroll: false });
    }
  };

  const lastCountRef = useRef<number | null>(hasSeed ? initialCount : null);
  useEffect(() => {
    if (typeof companiesData?.count === "number") {
      lastCountRef.current = companiesData.count;
    }
  }, [companiesData?.count]);

  useEffect(() => {
    if (typeof companiesData?.count === "number") {
      const pages = Math.max(1, Math.ceil(companiesData.count / itemsPerPage));
      if (currentPage > pages - 1) {
        setCurrentPage(pages - 1);
      }
    }
  }, [companiesData?.count, itemsPerPage, currentPage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!city?.id) return;

    const slug = getCitySlugById(city.id);
    const target = buildPrettyPath(currentPage, { cityId: city.id, citySlug: slug });
    const current = `${window.location.pathname}${window.location.search ?? ""}`;

    if (current !== target && window.history?.replaceState) {
      window.history.replaceState(null, "", target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id, currentPage]);

  const handlePageChange = useCallback((p: number) => {
    setCurrentPage(p);
    pushPretty(p, suppressCategoryUI ? { serviceId: null, categoryId: null } : undefined);
  }, [pushPretty, suppressCategoryUI]);

  const pageTitle = titleSubjectName
    ? composeTitle(titleSubjectName, currentLocale, displayCityName)
    : t("companyListPageTitle", { city: displayCityName });

  const pageDescription = descriptionSubjectText
    ? composeDescription(descriptionSubjectText, currentLocale)
    : t("companyListPageDescription", { city: displayCityName });

  const seoBlockPlain = t("companyListPageSeo", { city: displayCityName });

  const isChildId = (id: number | null) =>
    !!id && categories.some(p => p.children?.some(c => c.id === id));

  const subcategoryIdForUI = suppressCategoryUI
    ? null
    : (serviceId ?? (isChildId(categoryId) ? categoryId : null));

  const uiCurrentPage = currentPage;

  function upsertMeta(attr: "name" | "property", key: string, content: string) {
    if (typeof document === "undefined") return;
    let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attr, key);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  }

  useEffect(() => {
    if (typeof document === "undefined") return;

    const cityPhrase =
      currentLocale === "ru" ? ` в городе ${displayCityName}` :
        currentLocale === "ky" ? ` ${displayCityName} шаарында` :
          ` in ${displayCityName}`;

    const subjectFallback =
      titleSubjectName ||
      (currentLocale === "ru" ? "Клининговые услуги" :
        currentLocale === "ky" ? "Клининг кызматтары" :
          "Cleaning services");

    const lowPricesLabel =
      currentLocale === "ru" ? "низкие цены" :
        currentLocale === "ky" ? "арзан баалар" :
          "low prices";

    const metaTitle = `${subjectFallback}${cityPhrase} | ${lowPricesLabel} | clean.kg`;

    const descSubject = (descriptionSubjectText && descriptionSubjectText.trim())
      ? descriptionSubjectText.trim()
      : subjectFallback;

    const metaDescription = `${descSubject}${cityPhrase}`;

    document.title = metaTitle;
    upsertMeta("name", "description", metaDescription);
    upsertMeta("property", "og:title", metaTitle);
    upsertMeta("property", "og:description", metaDescription);
    upsertMeta("name", "twitter:title", metaTitle);
    upsertMeta("name", "twitter:description", metaDescription);
  }, [
    currentLocale,
    displayCityName,
    titleSubjectName,
    descriptionSubjectText,
  ]);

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
            {/* CITY DROPDOWN */}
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
                  {citiesQuery.isLoading || (citiesQuery.isFetching && !citiesQuery.isFetched) ? (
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
                  onChangeCategory={(id) => { setSuppressCategoryUI(false); onChangeCategory(id); }}
                  onChangeSubcategory={(v) => { setSuppressCategoryUI(false); onChangeSubcategory(v); }}
                  subcategoryId={subcategoryIdForUI}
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
        onChangeService={onChangeSubcategory}
      />
    </>
  );
}