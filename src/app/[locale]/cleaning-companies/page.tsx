import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";
import type { CategoryType, CompanyItemType } from "./types";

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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  const cityCookie = (await cookies()).get("selected_city")?.value;

  let cityName = "Бишкек";
  try {
    if (cityCookie) {
      const parsed = JSON.parse(cityCookie) as { name?: string };
      if (parsed?.name) cityName = parsed.name;
    }
  } catch { }

  return {
    title: t("companyListPageTitle", { city: cityName }),
    description: t("companyListPageDescription", { city: cityName }),
    alternates: {
      canonical: `https://clean.kg/ru/cleaning-companies`,
      languages: {
        "x-default": "https://clean.kg/ky/cleaning-companies",
        ru: "https://clean.kg/ru/cleaning-companies",
        ky: "https://clean.kg/ky/cleaning-companies",
        en: "https://clean.kg/en/cleaning-companies",
      },
    },
    openGraph: {
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
      url: `https://clean.kg/ru/cleaning-companies`,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
    },
  };
}

export default async function Page() {
  const cookieStore = await cookies();

  // ГОРОДА
  const cities = await fetchCities();

  const cityFromCookie = resolveCityFromCookie(cities, cookieStore.get("selected_city")?.value);
  const defaultCity =
    cities.find((c) =>
      ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())
    ) || cities[0];

  const selectedCity = cityFromCookie ?? defaultCity;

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

  const params = new URLSearchParams({
    limit: String(ITEMS_PER_PAGE),
    offset: "0",
  });
  if (typeof initialCityId === "number") params.set("city", String(initialCityId));
  if (typeof cookieCategoryId === "number") params.set("category_id", String(cookieCategoryId));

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
    />
  );
}