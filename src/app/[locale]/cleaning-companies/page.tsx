import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";
import type { CategoryType, CompanyItemType } from "./types";

type Params = { locale: "ru" | "ky" | "en" };

export const dynamic = "auto";
export const revalidate = 120;

const API = (process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")) || "https://api.v1.clean.kg/api/v1";
const ITEMS_PER_PAGE = 18;

type CategoriesResp = { results: CategoryType[] };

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

const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
function normalizeParams(sp: RawSearchParams): ParsedSearchParams {
  return { city: one(sp.city), category: one(sp.category), subcategory: one(sp.subcategory), q: one(sp.q), page: one(sp.page) };
}

function slugify(input?: string): string {
  if (!input) return "";
  return input.toLowerCase().trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
function matchByAnyLocale<T extends { name_ru?: string; name_ky?: string; name_en?: string; name?: string }>(item: T, needle: string): boolean {
  const s = slugify(needle);
  return [item.name_ru, item.name_ky, item.name_en, item.name].filter(Boolean).some((n) => slugify(String(n)) === s);
}
function resolveCityIdByParam(cities: City[], param?: string): number | null {
  if (!param) return null;
  if (/^\d+$/.test(param)) return Number(param);
  const found = cities.find((c) => matchByAnyLocale(c, param));
  return found ? found.id : null;
}

// NEW: распознаём id категории/услуги из урла
function resolveCategoryIdsByParams(
  categories: CategoryType[],
  category?: string,
  subcategory?: string
): { categoryId: number | null; subcategoryId: number | null } {
  const isNum = (v?: string) => !!v && /^\d+$/.test(v);
  const s = (v?: string) => slugify(v || "");

  // числовые варианты
  if (isNum(subcategory)) return { categoryId: null, subcategoryId: Number(subcategory) };
  if (isNum(category)) return { categoryId: Number(category), subcategoryId: null };

  const subSlug = s(subcategory);
  const catSlug = s(category);

  if (subSlug) {
    for (const p of categories) {
      const ch = p.children?.find(c =>
        [c.name_ru, c.name_ky, c.name_en].filter(Boolean).some(n => slugify(String(n)) === subSlug)
      );
      if (ch) return { categoryId: null, subcategoryId: ch.id };
    }
  }

  if (catSlug) {
    const p = categories.find(c =>
      [c.name_ru, c.name_ky, c.name_en].filter(Boolean).some(n => slugify(String(n)) === catSlug)
    );
    if (p) return { categoryId: p.id, subcategoryId: null };
  }

  return { categoryId: null, subcategoryId: null };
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

async function fetchCategories(): Promise<CategoriesResp> {
  try {
    const res = await fetch(`${API}/directories/categories/`, {
      headers: { accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return { results: [] };
    const json = (await res.json()) as CategoriesResp;
    return { results: Array.isArray(json.results) ? json.results : [] };
  } catch {
    return { results: [] };
  }
}

function resolveCityFromCookie(cities: City[], cookieValue: string | undefined): City | undefined {
  if (!cookieValue) return undefined;
  try {
    const parsed = JSON.parse(cookieValue) as { id?: number; name?: string };
    if (typeof parsed?.id === "number") return cities.find((c) => c.id === parsed.id);
    if (parsed?.name) {
      const target = parsed.name.trim().toLowerCase();
      return cities.find((c) => [c.name, c.name_ru, c.name_ky, c.name_en].filter(Boolean).some((n) => (n as string).trim().toLowerCase() === target));
    }
  } catch { }
  return undefined;
}

export async function generateMetadata({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<RawSearchParams>; }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations();

  const cityCookie = (await cookies()).get("selected_city")?.value;
  let cityName = "Бишкек";
  try {
    if (cityCookie) {
      const parsed = JSON.parse(cityCookie) as { name?: string };
      if (parsed?.name) cityName = parsed.name;
    }
  } catch { }

  const sp = await searchParams;
  const hasQuery = Object.keys(sp || {}).length > 0;

  const BASE = "https://clean.kg";
  const href = `${BASE}/${locale}/cleaning-companies`;

  return {
    metadataBase: new URL(BASE),
    title: t("companyListPageTitle", { city: cityName }),
    description: t("companyListPageDescription", { city: cityName }),
    alternates: {
      canonical: href,
      languages: {
        ru: `${BASE}/ru/cleaning-companies`,
        ky: `${BASE}/ky/cleaning-companies`,
        en: `${BASE}/en/cleaning-companies`,
        "x-default": `${BASE}/ky/cleaning-companies`,
      },
    },
    openGraph: { title: t("companyListPageTitle", { city: cityName }), description: t("companyListPageDescription", { city: cityName }), url: href, type: "website", locale },
    twitter: { card: "summary", title: t("companyListPageTitle", { city: cityName }), description: t("companyListPageDescription", { city: cityName }) },
    robots: hasQuery
      ? { index: false, follow: true, googleBot: { index: false, follow: true, "max-image-preview": "large" } }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const sp = normalizeParams((await searchParams) ?? {});
  const cookieStore = await cookies();

  const [cities, categoriesResp] = await Promise.all([fetchCities(), fetchCategories()]);

  const cityIdFromQuery = resolveCityIdByParam(cities, sp.city ?? undefined);
  const cityFromQuery = typeof cityIdFromQuery === "number" ? cities.find((c) => c.id === cityIdFromQuery) : undefined;
  const cityFromCookie = cityFromQuery ? undefined : resolveCityFromCookie(cities, cookieStore.get("selected_city")?.value);
  const defaultCity =
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) || cities[0];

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
    selectedCity?.name_ru || selectedCity?.name_en || selectedCity?.name_ky || selectedCity?.name || null;

  const { categoryId, subcategoryId } = resolveCategoryIdsByParams(
    categoriesResp.results || [],
    sp.category,
    sp.subcategory
  );

  const pageFromQuery = sp.page ? Math.max(0, Number(sp.page)) : 0;
  const qFromQuery = sp.q?.trim() || "";

  const initialCompanies: CompanyItemType[] = [];
  const initialCount = 0;

  return (
    <CleaningCompaniesClient
      initialCityId={initialCityId}
      initialCityName={initialCityName}
      selectedCityNames={selectedCityNames}
      initialCategories={categoriesResp.results}
      initialCompanies={initialCompanies}
      initialCount={initialCount}
      itemsPerPage={ITEMS_PER_PAGE}
      initialCategoryId={categoryId}
      initialServiceId={subcategoryId}
      initialSearchQuery={qFromQuery}
      initialPage={pageFromQuery}
    />
  );
}