import type { Metadata } from "next";
import { cookies } from "next/headers";
import CleaningCompaniesClient from "../CleaningCompaniesClient";
import { CategoryChildren, CategoryType, CompanyItemType } from "../types";

type Locale = "ru" | "ky" | "en";
type Params = { locale: Locale; pretty?: string[] };

export const dynamic = "force-dynamic";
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

type NamedNode = {
  slug?: string;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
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

type CategoryNodeWithMedia = (CategoryType | CategoryChildren | NamedNode) & {
  icon?: string | null;
  icon_url?: string | null;
  image?: string | null;
  image_url?: string | null;
  iconSvg?: string | null;
  icon_svg?: string | null;
};

// function absUrl(base: string, maybe: string | undefined | null): string | null {
//   if (!maybe) return null;
//   if (/^https?:\/\//i.test(maybe)) return maybe;
//   return `${base}${maybe.startsWith('/') ? '' : '/'}${maybe}`;
// }

// function pickCategoryIcon(node?: CategoryNodeWithMedia, BASE = "https://clean.kg"): string | null {
//   if (!node) return null;
//   const candidates = [
//     node.icon,
//     node.icon_url,
//     node.image,
//     node.image_url,
//     node.iconSvg,
//     node.icon_svg,
//   ].filter(Boolean) as string[];
//   for (const c of candidates) {
//     const u = absUrl(BASE, c);
//     if (u) return u;
//   }
//   return null;
// }

/** ---------- METADATA ---------- */
export async function generateMetadata(
  { params, searchParams }: { params: Promise<Params>; searchParams: Promise<RawSearchParams> }
): Promise<Metadata> {
  const { locale, pretty } = await params;
  const sp = await searchParams;
  const BASE = "https://clean.kg";

  const cityFromQuery = sp?.city ? (Array.isArray(sp.city) ? sp.city[0] : String(sp.city)) : undefined;

  const prettyFromParams = Array.isArray(pretty) && pretty.length ? pretty.join("/") : undefined;
  const prettyFromQuery = sp?.pretty
    ? (Array.isArray(sp.pretty) ? sp.pretty[0] : String(sp.pretty))
    : undefined;

  const prettySeg = prettyFromParams ?? prettyFromQuery;
  const segFromUrl = prettySeg ? `/${prettySeg}` : ``;

  const pageRaw = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const pageSuffix = pageRaw && Number(pageRaw) > 1 ? `?page=${Number(pageRaw)}` : "";
  const prettyRaw = prettySeg && !prettySeg.startsWith(":") ? prettySeg : undefined;

  const [cities, categoriesResp] = await Promise.all([
    fetchCities(),
    fetchCategories(),
  ]);

  const SPLIT = "-v-gorode-";
  let nameSlug: string | undefined;
  let citySlugFromPretty: string | undefined;
  if (prettyRaw && prettyRaw.includes(SPLIT)) {
    const i = prettyRaw.indexOf(SPLIT);
    nameSlug = slugify(prettyRaw.slice(0, i));
    citySlugFromPretty = slugify(prettyRaw.slice(i + SPLIT.length));
  }

  const resolveCityByAny = (val?: string) => {
    if (!val) return undefined;
    const needle = slugify(val);
    if (/^\d+$/.test(val)) {
      const byId = cities.find(c => c.id === Number(val));
      if (byId) return byId;
    }
    const bySlug = cities.find(c => c.slug && slugify(c.slug) === needle);
    if (bySlug) return bySlug;
    const byName = cities.find(c =>
      [c.name_ru, c.name_ky, c.name_en, c.name].filter(Boolean)
        .some(n => slugify(String(n)) === needle)
    );
    return byName;
  };

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;
  const cityFromCookie = resolveCityFromCookie(cities, cityCookie);



  const cityFromPrettyObj = resolveCityByAny(citySlugFromPretty);
  const cityFromQueryObj = resolveCityByAny(cityFromQuery);
  // const cityObj = cityFromPrettyObj ?? cityFromQueryObj;

  const cityObj =
    cityFromPrettyObj ??
    cityFromQueryObj ??
    cityFromCookie ??
    (cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) || cities[0]);

  let subjectNode: CategoryNodeWithMedia | null = null;
  if (nameSlug) {
    const r = resolveCategoryIdsByParams(categoriesResp.results || [], nameSlug);
    if (r.subcategoryId) {
      for (const p of categoriesResp.results) {
        const ch = p.children?.find((c) => c.id === r.subcategoryId) as CategoryChildren | undefined;
        if (ch) { subjectNode = ch; break; }
      }
    } else if (r.categoryId) {
      const parent = (categoriesResp.results || []).find((c) => c.id === r.categoryId) || null;
      if (parent) subjectNode = parent;
    }
  }

  const nameSlugByLocale = (l: Locale) => {
    if (!subjectNode) return null;
    const pick =
      (l === "ru" ? subjectNode.name_ru :
        l === "ky" ? subjectNode.name_ky :
          subjectNode.name_en) || subjectNode.name_ru || subjectNode.name_ky || subjectNode.name_en || "";
    const base = subjectNode.slug || pick;
    return slugify(base);
  };

  const citySlugByLocale = (l: Locale) => {
    if (!cityObj) return null;
    const pick =
      (l === "ru" ? cityObj.name_ru :
        l === "ky" ? cityObj.name_ky :
          cityObj.name_en) || cityObj.name_ru || cityObj.name_ky || cityObj.name_en || cityObj.name || "";
    const base = cityObj.slug || pick;
    return slugify(base);
  };

  const segByLocale: Record<Locale, string> = { ru: segFromUrl, ky: segFromUrl, en: segFromUrl };

  const hasValidPair = Boolean(subjectNode && cityObj);
  if (hasValidPair) {
    (["ru", "ky", "en"] as const).forEach((l) => {
      segByLocale[l] = `/${nameSlugByLocale(l)}-v-gorode-${citySlugByLocale(l)}`;
    });
  }

  // if (subjectNode && cityObj) {
  //   (["ru", "ky", "en"] as const).forEach((l) => {
  //     segByLocale[l] = `/${nameSlugByLocale(l)}-v-gorode-${citySlugByLocale(l)}`;
  //   });
  // }

  const selectedCity =
    cityObj ||
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) ||
    cities[0];

  const cityName = cityNameByLocale(selectedCity, locale);

  const SUBJECT_FALLBACK = { ru: "Клининговые услуги", ky: "Клининг кызматтары", en: "Cleaning services" } as const;
  const DESCRIPTION_FALLBACK = {
    ru: `Клининговые компании города ${cityName} – цены, отзывы и быстрый онлайн-заказ уборки`,
    ky: `${cityName} шаарындагы тазалоочу компаниялар – баалар, сын-пикирлер жана тез онлайн тазалоо заказдары.`,
    en: `Cleaning companies in ${cityName} – prices, reviews, and quick online cleaning orders.`
  } as const;
  const LOW_PRICES = { ru: "низкие цены", ky: "арзан баалар", en: "low prices" } as const;

  const subjectName =
    subjectNode
      ? getNodeNameByLocale(
        { name_ru: subjectNode.name_ru, name_ky: subjectNode.name_ky, name_en: subjectNode.name_en },
        locale
      )
      : null;

  const subjectDesc =
    subjectNode
      ? getNodeDescByLocale(
        { description_ru: subjectNode.description_ru, description_ky: subjectNode.description_ky, description_en: subjectNode.description_en },
        locale
      )
      : null;

  const cityPhrase = locale === "ru" ? ` в городе ${cityName}` : locale === "ky" ? ` ${cityName} шаарында` : ` in ${cityName}`;
  const SUBJECT = subjectName || SUBJECT_FALLBACK[locale];
  const TITLE = `${SUBJECT}${cityPhrase} | ${LOW_PRICES[locale]} | Clean.kg`;
  const DESCRIPTION = `${(subjectDesc?.trim() || DESCRIPTION_FALLBACK[locale])}`;
  const OG_LOCALE = locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US";

  const isValidPretty = Boolean((subjectNode && cityObj) || (nameSlug && citySlugFromPretty));
  const seg = hasValidPair ? segByLocale[locale] : '';
  const canonical = `${BASE}/${locale}/cleaning-companies${seg}${pageSuffix}`;
  const hrefFor = (l: Locale) => `${BASE}/${l}/cleaning-companies${isValidPretty ? segByLocale[l] : ''}${pageSuffix}`;

  // const categoryIcon = pickCategoryIcon(subjectNode ?? undefined, BASE);
  const OG_IMAGE = `${BASE}/mainGraph.png`;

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
      alternateLocale: (["ru_RU", "ky_KG", "en_US"] as const).filter(l => l !== OG_LOCALE),
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Clean.kg" }],
    },
    twitter: {
      card: "summary",
      title: TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

export default async function Page(
  { params, searchParams }: { params: Promise<Params>; searchParams: Promise<RawSearchParams> }
) {
  const { pretty } = await params;
  const sp = await searchParams;

  const prettyFromParams = Array.isArray(pretty) && pretty.length ? pretty.join("/") : undefined;
  const prettyFromQuery = sp?.pretty
    ? (Array.isArray(sp.pretty) ? sp.pretty[0] : String(sp.pretty))
    : undefined;

  const prettySeg = prettyFromParams ?? prettyFromQuery;
  const rawSeg = prettySeg && !prettySeg.startsWith(":") ? prettySeg : undefined;

  const { nameSlug, citySlug } = parsePrettySegment(rawSeg);

  const [cities, categoriesResp] = await Promise.all([fetchCities(), fetchCategories()]);
  const cityIdFromPretty = citySlug ? resolveCityIdByParam(cities, citySlug) : null;
  const resolved = resolveCategoryIdsByParams(categoriesResp.results || [], nameSlug);

  let categoryId = resolved.categoryId;
  let subcategoryId = resolved.subcategoryId;

  if (!categoryId && subcategoryId) {
    categoryId = subcategoryId;
    subcategoryId = null;
  }

  const cookieStore = await cookies();

  const cityCookie = cookieStore.get("selected_city")?.value;

  const cityFromCookie = resolveCityFromCookie(cities, cityCookie);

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

  const prefCategoryRaw = cookieStore.get("pref_category_id")?.value;
  const prefCategoryId = prefCategoryRaw && /^\d+$/.test(prefCategoryRaw) ? Number(prefCategoryRaw) : null;

  if (!categoryId && typeof prefCategoryId === "number") {
    categoryId = prefCategoryId;
  }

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
      initialSearchQuery={qFromQuery}
      initialPage={pageFromQuery}
      initialCitySlug={initialCitySlug}
    />
  );
}