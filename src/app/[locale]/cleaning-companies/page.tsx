import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";
import type { CategoryType, CompanyItemType } from "./types";

type Params = { locale: 'ru' | 'ky' | 'en' };

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const API =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://api.v1.clean.kg/api/v1";
const ITEMS_PER_PAGE = 18;

type CategoriesResp = { results: CategoryType[] };
type CompaniesResp = { results: CompanyItemType[]; count: number };
type SafeInit = RequestInit & { timeoutMs?: number; retries?: number };

type City = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
};

type RawSearchParams = Record<string, string | string[] | undefined>;
type ParsedSearchParams = {
  city?: string;
  category?: string;
  subcategory?: string;
  q?: string;
  page?: string;
};

function normalizeParams(sp: RawSearchParams): ParsedSearchParams {
  const one = (v?: string | string[]) => Array.isArray(v) ? v[0] : v;
  return {
    city: one(sp.city),
    category: one(sp.category),
    subcategory: one(sp.subcategory),
    q: one(sp.q),
    page: one(sp.page),
  };
}

function slugify(input?: string): string {
  if (!input) return "";
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function matchByAnyLocale<T extends { name_ru?: string; name_ky?: string; name_en?: string; name?: string }>(
  item: T,
  needle: string
): boolean {
  const s = slugify(needle);
  return [item.name_ru, item.name_ky, item.name_en, item.name]
    .filter(Boolean)
    .some(n => slugify(String(n)) === s);
}

function resolveCityIdByParam(cities: City[], param?: string): number | null {
  if (!param) return null;
  // если уже число — оставляем совместимость
  if (/^\d+$/.test(param)) return Number(param);
  const found = cities.find(c => matchByAnyLocale(c, param));
  return found ? found.id : null;
}

function resolveCategoryIdsByParams(
  categories: CategoryType[],
  category?: string,
  subcategory?: string
): {
  categoryId: number | null;
  subcategoryId: number | null;
} {
  // числовые значения поддерживаем для обратной совместимости
  if (subcategory && /^\d+$/.test(subcategory)) return { categoryId: null, subcategoryId: Number(subcategory) };
  if (category && /^\d+$/.test(category)) return { categoryId: Number(category), subcategoryId: null };

  let catId: number | null = null;
  let subId: number | null = null;

  const subSlug = subcategory ? slugify(subcategory) : "";
  const catSlug = category ? slugify(category) : "";

  // ищем подкатегорию по локализованным именам
  if (subSlug) {
    for (const p of categories) {
      const child = p.children?.find(ch => matchByAnyLocale(ch, subSlug));
      if (child) {
        subId = child.id;
        break;
      }
    }
  }

  // если не нашли подкатегорию — ищем категорию
  if (!subId && catSlug) {
    const parent = categories.find(p => matchByAnyLocale(p, catSlug));
    if (parent) catId = parent.id;
  }

  return { categoryId: catId, subcategoryId: subId };
}

async function safeJson<T>(url: string, fallback: T, init?: SafeInit): Promise<T> {
  const retries = init?.retries ?? 1;
  const timeoutMs = init?.timeoutMs ?? 7000;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        cache: "no-store",
        headers: { accept: "application/json", ...(init?.headers ?? {}) },
        signal: controller.signal,
        ...init,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      clearTimeout(timer);
      if (attempt === retries) {
        console.warn("[safeJson] fallback:", url, (err as Error)?.message);
        return fallback;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  return fallback;
}

async function fetchCities(): Promise<City[]> {
  try {
    const res = await fetch(`${API}/directories/cities/`, {
      headers: { accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { results?: City[] };
    return Array.isArray(json.results) ? json.results : [];
  } catch {
    return [];
  }
}

function resolveCityFromCookie(cities: City[], cookieValue: string | undefined): City | undefined {
  if (!cookieValue) return undefined;
  try {
    const parsed = JSON.parse(cookieValue) as { id?: number; name?: string };
    if (typeof parsed?.id === "number") {
      return cities.find((c) => c.id === parsed.id);
    }
    if (parsed?.name) {
      const target = parsed.name.trim().toLowerCase();
      return cities.find((c) =>
        [c.name, c.name_ru, c.name_ky, c.name_en]
          .filter(Boolean)
          .some((n) => (n as string).trim().toLowerCase() === target)
      );
    }
  } catch { }
  return undefined;
}

export async function generateMetadata(
  { params, searchParams }: {
    params: Promise<Params>;
    searchParams: Promise<RawSearchParams>;
  }
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations();

  // город для заголовков/описаний
  const cityCookie = (await cookies()).get("selected_city")?.value;
  let cityName = "Бишкек";
  try {
    if (cityCookie) {
      const parsed = JSON.parse(cityCookie) as { name?: string };
      if (parsed?.name) cityName = parsed.name;
    }
  } catch { }

  // если есть любые query-параметры — это «вариант» страницы → noindex
  const sp = await searchParams;
  const hasQuery = Object.keys(sp || {}).length > 0;

  const BASE = "https://clean.kg";
  const href = `${BASE}/${locale}/cleaning-companies`;

  return {
    metadataBase: new URL(BASE),
    title: t("companyListPageTitle", { city: cityName }),
    description: t("companyListPageDescription", { city: cityName }),
    alternates: {
      canonical: href, // канонический — ВСЕГДА без query
      languages: {
        ru: `${BASE}/ru/cleaning-companies`,
        ky: `${BASE}/ky/cleaning-companies`,
        en: `${BASE}/en/cleaning-companies`,
        "x-default": `${BASE}/ky/cleaning-companies`,
      },
    },
    openGraph: {
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
      url: href, // без query
      type: "website",
      locale,
    },
    twitter: {
      card: "summary",
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
    },
    robots: hasQuery
      ? {
        index: false,
        follow: true,
        googleBot: { index: false, follow: true, "max-image-preview": "large" },
      }
      : {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large" },
      },
  };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = normalizeParams((await searchParams) ?? {});
  const cookieStore = await cookies();

  // ГОРОДА
  const cities = await fetchCities();
  const cityIdFromQuery = resolveCityIdByParam(cities, sp.city ?? undefined);

  const cityFromQuery = typeof cityIdFromQuery === "number"
    ? cities.find(c => c.id === cityIdFromQuery)
    : undefined;

  const cityFromCookie = cityFromQuery
    ? undefined
    : resolveCityFromCookie(cities, cookieStore.get("selected_city")?.value);

  const defaultCity =
    cities.find((c) =>
      ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())
    ) || cities[0];

  const selectedCity = cityFromQuery ?? cityFromCookie ?? defaultCity;

  const initialCityId = selectedCity?.id ?? null;
  const selectedCityNames = selectedCity
    ? {
      ru: (selectedCity.name_ru || selectedCity.name || "").trim(),
      ky: (selectedCity.name_ky || selectedCity.name || "").trim(),
      en: (selectedCity.name_en || selectedCity.name || "").trim(),
    }
    : { ru: "", ky: "", en: "" };

  const initialCityName =
    selectedCity?.name_ru ||
    selectedCity?.name_en ||
    selectedCity?.name_ky ||
    selectedCity?.name ||
    null;

  // КАТЕГОРИИ / КОМПАНИИ
  const categoryCookie = cookieStore.get("categoryId")?.value;
  const cookieCategoryId = categoryCookie ? Number(categoryCookie) : null;

  const categoriesJson = await safeJson<CategoriesResp>(
    `${API}/directories/categories/`,
    { results: [] },
    { retries: 1, timeoutMs: 7000 }
  );

  // человекопонятные параметры -> id
  const { categoryId: categoryIdFromQuery, subcategoryId: subcategoryIdFromQuery } =
    resolveCategoryIdsByParams(categoriesJson.results || [], sp.category, sp.subcategory);

  const qFromQuery = sp.q?.trim() || undefined;
  const pageFromQuery = sp.page ? Math.max(0, Number(sp.page)) : 0;

  const params = new URLSearchParams({
    limit: String(ITEMS_PER_PAGE),
    offset: String(pageFromQuery * ITEMS_PER_PAGE),
  });
  if (typeof initialCityId === "number") params.set("city", String(initialCityId));

  const effectiveCategory =
    (subcategoryIdFromQuery ?? categoryIdFromQuery) ?? cookieCategoryId ?? null;
  if (typeof effectiveCategory === "number") params.set("category_id", String(effectiveCategory));
  if (qFromQuery) params.set("search", qFromQuery);

  const companiesJson = await safeJson<CompaniesResp>(
    `${API}/companies/?${params.toString()}`,
    { results: [], count: 0 },
    { retries: 1, timeoutMs: 7000 }
  );

  const initialCompanies: CompanyItemType[] = Array.isArray(companiesJson.results)
    ? companiesJson.results
    : [];
  const initialCount: number =
    typeof companiesJson.count === "number"
      ? companiesJson.count
      : Array.isArray(companiesJson.results)
        ? companiesJson.results.length
        : 0;

  return (
    <CleaningCompaniesClient
      initialCityId={initialCityId}
      initialCityName={initialCityName}
      selectedCityNames={selectedCityNames}
      initialCategories={categoriesJson.results}
      initialCompanies={initialCompanies}
      initialCount={initialCount}
      itemsPerPage={ITEMS_PER_PAGE}
      initialCategoryId={categoryIdFromQuery ?? null}
      initialServiceId={subcategoryIdFromQuery ?? null}
      initialSearchQuery={qFromQuery || ""}
      initialPage={pageFromQuery}
    />
  );
}