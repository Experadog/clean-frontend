import type { Metadata } from "next";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";
import type { CategoryChildren, CategoryType, CompanyItemType } from "./types";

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
  slug?: string;
};

type Service = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  slug?: string;
  description_ru?: string;
  description_ky?: string;
  description_en?: string;
};

type RawSearchParams = Record<string, string | string[] | undefined>;

const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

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
  const needle = slugify(param);
  const bySlug = cities.find((c) => (c.slug ? slugify(c.slug) === needle : false));
  if (bySlug) return bySlug.id;
  const foundByName = cities.find((c) => matchByAnyLocale(c, param));
  return foundByName ? foundByName.id : null;
}

function resolveCategoryIdsByParams(
  categories: CategoryType[],
  categoryOrSub?: string
): { categoryId: number | null; subcategoryId: number | null } {
  const s = (v?: string) => slugify(v || "");
  const needle = s(categoryOrSub);
  if (!needle) return { categoryId: null, subcategoryId: null };

  for (const p of categories) {
    const ch = p.children?.find((c) => {
      const bySlug = c.slug ? s(c.slug) === needle : false;
      const byName = [c.name_ru, c.name_ky, c.name_en].filter(Boolean).some((n) => s(String(n)) === needle);
      return bySlug || byName;
    });
    if (ch) return { categoryId: null, subcategoryId: ch.id };
  }

  const parent = categories.find((c) => {
    const bySlug = c.slug ? s(c.slug) === needle : false;
    const byName = [c.name_ru, c.name_ky, c.name_en].filter(Boolean).some((n) => s(String(n)) === needle);
    return bySlug || byName;
  });
  if (parent) return { categoryId: parent.id, subcategoryId: null };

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

async function fetchServices(): Promise<Service[]> {
  try {
    const res = await fetch(`${API}/directories/services/`, {
      headers: { accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { results?: Service[] };
    return Array.isArray(json.results) ? json.results : [];
  } catch {
    return [];
  }
}

function resolveServiceIdByParam(services: Service[], nameOrSlug?: string): { id: number | null; slug: string | null } {
  if (!nameOrSlug) return { id: null, slug: null };
  const needle = slugify(nameOrSlug);
  const svc = services.find(s =>
    (s.slug ? slugify(s.slug) === needle : false) ||
    [s.name_ru, s.name_ky, s.name_en, s.name].filter(Boolean).some(n => slugify(String(n)) === needle)
  );
  if (!svc) return { id: null, slug: null };
  const slug = svc.slug ? slugify(svc.slug) :
    (svc.name_ru || svc.name_ky || svc.name_en || svc.name ? slugify(String(svc.name_ru || svc.name_ky || svc.name_en || svc.name)) : null);
  return { id: svc.id, slug: slug ?? null };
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

function parsePrettySegment(seg?: string): { nameSlug?: string; citySlug?: string } {
  if (!seg) return {};
  const SPLIT = "-v-gorode-";
  const i = seg.indexOf(SPLIT);
  if (i === -1) return {};
  const nameSlug = seg.slice(0, i).trim().toLowerCase();
  const citySlug = seg.slice(i + SPLIT.length).trim().toLowerCase();
  return { nameSlug, citySlug };
}

type Locale = "ru" | "ky" | "en";

function cityNameByLocale(city?: City, locale: Locale = "ru"): string {
  const ru = (city?.name_ru?.trim() || city?.name?.trim() || city?.name_en?.trim() || city?.name_ky?.trim() || "Бишкек");
  const ky = (city?.name_ky?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_en?.trim() || "Бишкек");
  const en = (city?.name_en?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_ky?.trim() || "Bishkek");
  if (locale === "ky") return ky;
  if (locale === "en") return en;
  return ru;
}

function getNodeNameByLocale(
  node?: { name_ru?: string; name_ky?: string; name_en?: string; name?: string },
  locale: Locale = "ru"
): string {
  if (!node) return "";
  if (locale === "ky") return node.name_ky || node.name || node.name_ru || node.name_en || "";
  if (locale === "en") return node.name_en || node.name || node.name_ru || node.name_ky || "";
  return node.name_ru || node.name || node.name_en || node.name_ky || "";
}

function getNodeDescByLocale(
  node?: { description_ru?: string; description_ky?: string; description_en?: string },
  locale: Locale = "ru"
): string {
  if (!node) return "";
  if (locale === "ky") return node.description_ky || node.description_ru || node.description_en || "";
  if (locale === "en") return node.description_en || node.description_ru || node.description_ky || "";
  return node.description_ru || node.description_ky || node.description_en || "";
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const { locale } = await params; // "ru" | "ky" | "en"
  const sp = await searchParams;

  const BASE = "https://clean.kg";

  const pretty = one(sp.pretty);
  const page = one(sp.page);
  const seg = pretty ? `/${encodeURIComponent(pretty)}` : "";
  const pageSuffix = page && Number(page) > 1 ? `?page=${Number(page)}` : "";

  const hrefFor = (l: Locale) => `${BASE}/${l}/cleaning-companies${seg}${pageSuffix}`;
  const canonical = hrefFor(locale);

  // данные из API
  const [cities, categoriesResp, services] = await Promise.all([
    fetchCities(),
    fetchCategories(),
    fetchServices(),
  ]);

  // текущий город: из pretty -> по cookie -> дефолт
  const { nameSlug, citySlug } = parsePrettySegment(pretty || undefined);
  const bySlug: City | undefined = citySlug
    ? cities.find((c) => (c.slug ? slugify(c.slug) === slugify(citySlug) : false))
    : undefined;

  let selectedCity: City | undefined = bySlug;
  if (!selectedCity) {
    try {
      const cityCookie = (await cookies()).get("selected_city")?.value;
      selectedCity = resolveCityFromCookie(cities, cityCookie);
    } catch { /* no-op */ }
  }
  if (!selectedCity) {
    selectedCity =
      cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) ||
      cities[0];
  }

  const cityName = cityNameByLocale(selectedCity, locale);

  // вычисляем subject/description из услуги или категории (учитывая локаль)
  let subjectName: string | null = null;
  let subjectDesc: string | null = null;

  if (nameSlug) {
    const svcRef = resolveServiceIdByParam(services, nameSlug);
    if (svcRef.id) {
      const svcObj = services.find(s => s.id === svcRef.id);
      subjectName = getNodeNameByLocale(
        { name_ru: svcObj?.name_ru, name_ky: svcObj?.name_ky, name_en: svcObj?.name_en, name: svcObj?.name },
        locale
      ) || null;
      subjectDesc = getNodeDescByLocale(
        { description_ru: svcObj?.description_ru, description_ky: svcObj?.description_ky, description_en: svcObj?.description_en },
        locale
      ) || null;
    }
  }

  if (!subjectName && nameSlug) {
    const r = resolveCategoryIdsByParams(categoriesResp.results || [], nameSlug);
    if (r.subcategoryId) {
      for (const p of categoriesResp.results) {
        const ch = p.children?.find(c => c.id === r.subcategoryId);
        if (ch) {
          subjectName = getNodeNameByLocale(ch, locale) || null;
          subjectDesc = getNodeDescByLocale(ch as CategoryChildren, locale) || null;
          break;
        }
      }
    } else if (r.categoryId) {
      const parent = (categoriesResp.results || []).find(c => c.id === r.categoryId);
      if (parent) {
        subjectName = getNodeNameByLocale(parent, locale) || null;
        subjectDesc = getNodeDescByLocale(parent as CategoryType, locale) || null;
      }
    }
  }

  // одноразовые куки категории — тоже локализуем
  if (!subjectName) {
    try {
      const cs = await cookies();
      const prefCategoryIdRaw = cs.get("pref_category_id")?.value;
      const prefCategorySlug = cs.get("pref_category_slug")?.value;

      const s = (v?: string) => (v || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/-+/g, "-");

      const pickById = (id: number) => {
        for (const p of categoriesResp.results || []) {
          if (p.id === id) {
            return {
              name: getNodeNameByLocale(p, locale) || null,
              desc: getNodeDescByLocale(p as CategoryType, locale) || null,
            };
          }
          const ch = p.children?.find(c => c.id === id);
          if (ch) {
            return {
              name: getNodeNameByLocale(ch, locale) || null,
              desc: getNodeDescByLocale(ch as CategoryChildren, locale) || null,
            };
          }
        }
        return null;
      };

      const pickBySlug = (slug: string) => {
        const needle = s(slug);
        for (const p of categoriesResp.results || []) {
          if ((p.slug && s(p.slug) === needle) ||
            [p.name_ru, p.name_ky, p.name_en].filter(Boolean).some(n => s(String(n)) === needle)) {
            return {
              name: getNodeNameByLocale(p, locale) || null,
              desc: getNodeDescByLocale(p as CategoryType, locale) || null,
            };
          }
          const ch = p.children?.find(c =>
            (c.slug && s(c.slug) === needle) ||
            [c.name_ru, c.name_ky, c.name_en].filter(Boolean).some(n => s(String(n)) === needle)
          );
          if (ch) {
            return {
              name: getNodeNameByLocale(ch, locale) || null,
              desc: getNodeDescByLocale(ch as CategoryChildren, locale) || null,
            };
          }
        }
        return null;
      };

      if (prefCategoryIdRaw && /^\d+$/.test(prefCategoryIdRaw)) {
        const picked = pickById(Number(prefCategoryIdRaw));
        if (picked) {
          subjectName = picked.name;
          subjectDesc = picked.desc;
        }
      }
      if (!subjectName && prefCategorySlug) {
        const picked = pickBySlug(prefCategorySlug);
        if (picked) {
          subjectName = picked.name;
          subjectDesc = picked.desc;
        }
      }
    } catch { /* no-op */ }
  }

  // локализованные фразы
  const SUBJECT_FALLBACK = {
    ru: "Клининговые услуги",
    ky: "Клининг кызматтары",
    en: "Cleaning services",
  } as const;

  const LOW_PRICES = {
    ru: "низкие цены",
    ky: "арзан баалар",
    en: "low prices",
  } as const;

  const cityPhrase =
    locale === "ru" ? ` в городе ${cityName}` :
      locale === "ky" ? ` ${cityName} шаарында` :
        ` in ${cityName}`;

  const SUBJECT = subjectName || SUBJECT_FALLBACK[locale];
  const TITLE = `${SUBJECT}${cityPhrase} | ${LOW_PRICES[locale]} | clean.kg`;

  const descSubject = (subjectDesc && subjectDesc.trim()) ? subjectDesc.trim() : SUBJECT;
  const DESCRIPTION = `${descSubject}${cityPhrase}`;

  const OG_LOCALE = locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US";

  return {
    metadataBase: new URL(BASE),
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
      canonical,
      languages: {
        ru: hrefFor("ru"),
        ky: hrefFor("ky"),
        en: hrefFor("en"),
        "x-default": hrefFor("ru"),
      },
    },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: canonical,
      type: "website",
      locale: OG_LOCALE,
    },
    twitter: {
      card: "summary",
      title: TITLE,
      description: DESCRIPTION,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function Page({
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;

  const [cities, categoriesResp, services] = await Promise.all([fetchCities(), fetchCategories(), fetchServices()]);

  const rawSeg = one(sp.pretty) || undefined;
  const { nameSlug, citySlug } = parsePrettySegment(rawSeg);

  const cityIdFromPretty = citySlug ? resolveCityIdByParam(cities, citySlug) : null;
  const resolved = resolveCategoryIdsByParams(categoriesResp.results || [], nameSlug);

  let categoryId = resolved.categoryId;
  let subcategoryId = resolved.subcategoryId;

  if (!categoryId && subcategoryId) {
    categoryId = subcategoryId;
    subcategoryId = null;
  }

  let initialServiceId: number | null = null;
  let initialServiceSlug: string | null = null;

  if (!categoryId && !subcategoryId) {
    const svc = resolveServiceIdByParam(services, nameSlug);
    if (svc.id) {
      initialServiceId = svc.id;
      initialServiceSlug = svc.slug;
    }
  }

  let initialServiceFromCookie = false;
  const cookieStore = await cookies();

  const prefServiceRaw = cookieStore.get("pref_service_id")?.value;
  const prefServiceId = prefServiceRaw && /^\d+$/.test(prefServiceRaw) ? Number(prefServiceRaw) : null;

  const prefCategoryRaw = cookieStore.get("pref_category_id")?.value;
  const prefCategoryId = prefCategoryRaw && /^\d+$/.test(prefCategoryRaw) ? Number(prefCategoryRaw) : null;

  if (!categoryId && typeof prefCategoryId === "number") {
    categoryId = prefCategoryId;
  }

  if (!categoryId && typeof prefServiceId === "number") {
    initialServiceId = prefServiceId;
    initialServiceFromCookie = true;
  }

  if (!initialServiceId && !categoryId && typeof prefServiceId === "number") {
    initialServiceId = prefServiceId;
    initialServiceFromCookie = true;
  }

  const cityFromCookie = resolveCityFromCookie(cities, cookieStore.get("selected_city")?.value);
  const defaultCity =
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) || cities[0];

  const selectedCity =
    (typeof cityIdFromPretty === "number" ? cities.find((c) => c.id === cityIdFromPretty) : undefined) ??
    cityFromCookie ??
    defaultCity;

  const initialCitySlug = selectedCity?.slug || null;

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

  const pageFromQuery = sp?.page ? Math.max(0, Number(one(sp.page)) - 1) : 0;
  const qFromQuery = "";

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
      initialCategoryId={categoryId ?? null}
      initialServiceId={initialServiceId}
      initialServiceSlug={initialServiceSlug ?? null}
      initialServiceFromCookie={initialServiceFromCookie}
      initialSearchQuery={qFromQuery}
      initialPage={pageFromQuery}
      initialCitySlug={initialCitySlug}
    />
  );
}