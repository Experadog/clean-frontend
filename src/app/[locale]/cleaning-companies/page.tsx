import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";
import type { CategoryType, CompanyItemType } from "./types";

export const dynamic = "force-dynamic";
export const runtime = 'nodejs';

const API = process.env.NEXT_PUBLIC_API_URL ?? "https://api.v1.clean.kg/api/v1";
const ITEMS_PER_PAGE = 18;

type CategoriesResp = { results: CategoryType[] };
type CompaniesResp = { results: CompanyItemType[]; count: number };
type SafeInit = RequestInit & { timeoutMs?: number; retries?: number };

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

function parseCityCookie(value: string | undefined): { id: number | null; name: string | null } {
  if (!value) return { id: null, name: null };
  try {
    const parsed = JSON.parse(value) as unknown;
    if (parsed && typeof parsed === "object" && ("id" in parsed || "name" in parsed)) {
      const obj = parsed as { id?: unknown; name?: unknown };
      const id = typeof obj.id === "number" ? obj.id : null;
      const name = typeof obj.name === "string" ? obj.name : null;
      return { id, name };
    }
  } catch { }
  return { id: null, name: null };
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  const cityCookie = (await cookies()).get("selected_city")?.value;
  const { name: cityNameParsed } = parseCityCookie(cityCookie);
  const cityName = cityNameParsed ?? "Бишкек";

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

  // город из cookies
  const { id: initialCityId, name: initialCityName } = parseCityCookie(
    cookieStore.get("selected_city")?.value
  );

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
      initialCategories={categoriesJson.results}
      initialCompanies={initialCompanies}
      initialCount={initialCount}
      itemsPerPage={ITEMS_PER_PAGE}
    />
  );
}