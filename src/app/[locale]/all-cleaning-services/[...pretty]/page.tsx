import type { City } from "@/app/[locale]/[slug]/types";
import type { AllServiceType } from "@/app/types";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import ServicesCompaniesClient from "../components/ServicesCompaniesClient";

export const dynamic = "force-dynamic";

type Locale = "ru" | "ky" | "en";
type Params = { locale: Locale; pretty?: string[] };

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "https://api.v1.clean.kg/api/v1";

type RawSearchParams = Record<string, string | string[] | undefined>;

const slugify = (s?: string) =>
  (s || "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

function parsePretty(pretty?: string | string[]) {
  const raw = Array.isArray(pretty) && pretty.length ? pretty.join("/") : (pretty as string | undefined) || "";
  const SPLIT = "-v-gorode-";
  const i = raw.indexOf(SPLIT);
  if (i === -1) return { valid: false as const, serviceSlug: "", citySlug: "" };
  const serviceSlug = raw.slice(0, i).trim().toLowerCase();
  const citySlug = raw.slice(i + SPLIT.length).trim().toLowerCase();
  return { valid: Boolean(serviceSlug && citySlug), serviceSlug, citySlug };
}

async function fetchCities(): Promise<City[]> {
  try {
    const res = await fetch(`${API}/directories/cities/`, {
      next: { revalidate: 300 },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.results) ? (json.results as City[]) : [];
  } catch {
    return [];
  }
}

async function fetchAllServices(): Promise<AllServiceType[]> {
  try {
    const r = await fetch(`${API}/directories/services-all/`, {
      next: { revalidate: 300 },
      headers: { accept: "application/json" },
    });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j?.results) ? (j.results as AllServiceType[]) : [];
  } catch {
    return [];
  }
}

function locCityName(city?: City, locale: Locale = "ru") {
  const ru = city?.name_ru?.trim() || city?.name?.trim() || city?.name_en?.trim() || city?.name_ky?.trim() || "Бишкек";
  const ky = city?.name_ky?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_en?.trim() || "Бишкек";
  const en = city?.name_en?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_ky?.trim() || "Bishkek";
  return locale === "ky" ? ky : locale === "en" ? en : ru;
}

function getServiceNameByLocale(s?: AllServiceType, locale: Locale = "ru") {
  if (!s) return "";
  if (locale === "ky") return s.name_ky || s.name_ru || s.name_en || "";
  if (locale === "en") return s.name_en || s.name_ru || s.name_ky || "";
  return s.name_ru || s.name_en || s.name_ky || "";
}

function getServiceDescByLocale(s?: AllServiceType, locale: Locale = "ru") {
  if (!s) return "";
  if (locale === "ky") return s.description_ky || s.description_ru || s.description_en || "";
  if (locale === "en") return s.description_en || s.description_ru || s.description_ky || "";
  return s.description_ru || s.description_en || s.description_ky || "";
}

type AllServiceMaybeName = AllServiceType & Partial<{ name: string }>;

const serviceMatchesSlug = (s: AllServiceMaybeName, slug: string) => {
  const target = slugify(slug);
  return (
    (s.slug && slugify(s.slug) === target) ||
    [s.name_ru, s.name_en, s.name_ky, s.name].filter(Boolean).some((n) => slugify(String(n)) === target)
  );
};

type ServiceNodeWithMedia = AllServiceType & {
  icon?: string | null;
  icon_url?: string | null;
  image?: string | null;
  image_url?: string | null;
  iconSvg?: string | null;
  icon_svg?: string | null;
};

function absUrl(base: string, maybe?: string | null): string | null {
  if (!maybe) return null;
  if (/^https?:\/\//i.test(maybe)) return maybe;
  return `${base}${maybe.startsWith("/") ? "" : "/"}${maybe}`;
}

function pickServiceIcon(node?: ServiceNodeWithMedia, BASE = "https://clean.kg"): string | null {
  if (!node) return null;
  const candidates = [
    node.icon,
    node.icon_url,
    node.image,
    node.image_url,
    node.iconSvg,
    node.icon_svg,
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    const u = absUrl(BASE, c);
    if (u) return u;
  }
  return null;
}

/** ---------- METADATA ---------- */
export async function generateMetadata(
  { params, searchParams }: { params: Promise<Params>; searchParams: Promise<RawSearchParams> }
): Promise<Metadata> {
  const { locale, pretty } = await params;
  const sp = await searchParams;

  const BASE = "https://clean.kg";
  const prettyFromParams = Array.isArray(pretty) && pretty.length ? pretty.join("/") : undefined;
  const prettyFromQuery = sp?.pretty ? (Array.isArray(sp.pretty) ? sp.pretty[0] : String(sp.pretty)) : undefined;

  const prettySeg = prettyFromParams ?? prettyFromQuery;
  const segFromUrl = prettySeg ? `/${prettySeg}` : ``;

  const pageRaw = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
  const pageSuffix = pageRaw && Number(pageRaw) > 1 ? `?page=${Number(pageRaw)}` : "";

  const { serviceSlug, citySlug } = parsePretty(prettySeg);

  const [cities, services] = await Promise.all([fetchCities(), fetchAllServices()]);

  const cityObj = citySlug
    ? cities.find(
      (c) =>
        (c.slug && slugify(c.slug) === citySlug) ||
        [c.name_ru, c.name_en, c.name_ky, c.name].filter(Boolean).some((n) => slugify(String(n)) === citySlug)
    )
    : undefined;

  const serviceObj = serviceSlug
    ? (services as AllServiceMaybeName[]).find((s) => serviceMatchesSlug(s, serviceSlug))
    : undefined;

  const serviceSlugByLocale = (l: Locale) => {
    if (!serviceObj) return null;
    const pick =
      (l === "ru" ? serviceObj.name_ru : l === "ky" ? serviceObj.name_ky : serviceObj.name_en) ||
      serviceObj.name_ru ||
      serviceObj.name_ky ||
      serviceObj.name_en ||
      serviceObj.name ||
      "";
    const base = serviceObj.slug || pick;
    return slugify(base);
  };

  const citySlugByLocale = (l: Locale) => {
    if (!cityObj) return null;
    const pick =
      (l === "ru" ? cityObj.name_ru : l === "ky" ? cityObj.name_ky : cityObj.name_en) ||
      cityObj.name_ru ||
      cityObj.name_ky ||
      cityObj.name_en ||
      cityObj.name ||
      "";
    const base = cityObj.slug || pick;
    return slugify(base);
  };

  const segByLocale: Record<Locale, string> = { ru: segFromUrl, ky: segFromUrl, en: segFromUrl };
  if (serviceObj && cityObj) {
    (["ru", "ky", "en"] as const).forEach((l) => {
      segByLocale[l] = `/${serviceSlugByLocale(l)}-v-gorode-${citySlugByLocale(l)}`;
    });
  }

  const selectedCity =
    cityObj ||
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) ||
    cities[0];

  const cityName = locCityName(selectedCity, locale);

  const SUBJECT_FALLBACK = { ru: "Клининговые услуги", ky: "Клининг кызматтары", en: "Cleaning services" } as const;
  const LOW_PRICES = { ru: "низкие цены", ky: "арзан баалар", en: "low prices" } as const;

  const subjectName = serviceObj ? getServiceNameByLocale(serviceObj, locale) : null;
  const subjectDesc = serviceObj ? getServiceDescByLocale(serviceObj, locale) : null;

  const cityPhrase = locale === "ru" ? ` в городе ${cityName}` : locale === "ky" ? ` ${cityName} шаарында` : ` in ${cityName}`;
  const SUBJECT = (subjectName && subjectName.trim()) || SUBJECT_FALLBACK[locale];
  const TITLE = `${SUBJECT}${cityPhrase} | ${LOW_PRICES[locale]} | clean.kg`;
  const DESCRIPTION = `${(subjectDesc?.trim() || SUBJECT)}${cityPhrase}`;
  const OG_LOCALE = locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US";

  const isValidPretty = Boolean((serviceObj && cityObj) || (serviceSlug && citySlug));

  const basePath = `${BASE}/${locale}/all-cleaning-services`;
  const canonical = `${basePath}${isValidPretty ? segByLocale[locale] : ""}${pageSuffix}`;
  const hrefFor = (l: Locale) => `${BASE}/${l}/all-cleaning-services${isValidPretty ? segByLocale[l] : ""}${pageSuffix}`;

  const ogImage =
    (serviceObj ? pickServiceIcon(serviceObj as ServiceNodeWithMedia, BASE) : null) ||
    `${BASE}/openGraph.png`;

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
      alternateLocale: (["ru_RU", "ky_KG", "en_US"] as const).filter((l) => l !== OG_LOCALE),
      images: [
        {
          url: ogImage,
          alt: SUBJECT,
        },
      ],
    },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogImage] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

/** ---------- PAGE ---------- */
export default async function Page({ params }: { params: Promise<Params> }) {
  const { locale, pretty } = await params;
  const cookieStore = await cookies();
  const { serviceSlug, citySlug } = parsePretty(pretty);

  const [cities, services] = await Promise.all([fetchCities(), fetchAllServices()]);

  const city =
    cities.find((c) => {
      const s = slugify(citySlug);
      return (
        s &&
        [c.slug, c.name_ru, c.name, c.name_en, c.name_ky].filter(Boolean).some((n) => slugify(String(n)) === s)
      );
    }) ??
    (() => {
      try {
        const raw = cookieStore.get("selected_city")?.value;
        if (raw) {
          const j = JSON.parse(raw) as { name?: string; name_ru?: string; name_ky?: string; name_en?: string; slug?: string };
          const nm = j.slug || j.name_ru || j.name_ky || j.name_en || j.name;
          if (nm) return cities.find((c) => slugify(c.slug || c.name_ru || c.name || "") === slugify(nm));
        }
      } catch { }
      return cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) || cities[0];
    })();

  const byUrl =
    (services as AllServiceMaybeName[]).find((s) => (serviceSlug ? serviceMatchesSlug(s, serviceSlug) : false)) ?? null;

  const prefIdRaw = cookieStore.get("pref_service_id")?.value;
  const prefId = prefIdRaw && /^\d+$/.test(prefIdRaw) ? Number(prefIdRaw) : null;
  const prefSlug = cookieStore.get("pref_service_slug")?.value;

  const byCookie =
    (prefId != null ? services.find((s) => s.id === prefId) : undefined) ??
    ((services as AllServiceMaybeName[]).find((s) => (prefSlug ? serviceMatchesSlug(s, prefSlug) : false)) as AllServiceType | undefined) ??
    null;

  const service = byUrl ?? byCookie ?? null;

  return (
    <>
      {/* <CityMetaSync page="all-services" /> */}
      <ServicesCompaniesClient
        initialCityId={city?.id ?? null}
        initialCityName={(locale === "ru" ? city?.name_ru : locale === "ky" ? city?.name_ky : city?.name_en) || city?.name_ru || city?.name_en || city?.name_ky || ""}
        selectedCityNames={{ ru: city?.name_ru, ky: city?.name_ky, en: city?.name_en }}
        initialCompanies={[]}
        initialCount={0}
        itemsPerPage={12}
        initialServiceId={service?.id ?? null}
        initialServiceSlug={(service?.slug || slugify(service?.name_ru || service?.name_en || service?.name_ky || "")) || null}
        initialCitySlug={city?.slug ?? null}
      />
    </>
  );
}