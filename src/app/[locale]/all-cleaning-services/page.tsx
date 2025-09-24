import type { AllServiceType } from "@/app/types";
import CityMetaSync from "@/components/Seo/CityMetaSync";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { City } from "../[slug]/types";
import AllServicesClient from "./AllServicesClient";

export const dynamic = "force-dynamic";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "https://api.v1.clean.kg/api/v1";

type Locale = "ru" | "ky" | "en";
type Params = { locale: Locale };

interface CitiesResponse {
  results: City[];
}

async function fetchCities(): Promise<City[]> {
  const res = await fetch(`${API}/directories/cities/`, {
    next: { revalidate: 300 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as CitiesResponse;
  return Array.isArray(json.results) ? json.results : [];
}

function resolveCityFromCookie(cities: City[], cookieValue: string | undefined): City | undefined {
  if (!cookieValue) return undefined;
  try {
    const parsed = JSON.parse(cookieValue) as { id?: number; name?: string };
    if (parsed?.id != null) {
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

function cityNameByLocale(city?: City, locale: Locale = "ru"): string {
  const ru = (city?.name_ru?.trim() || city?.name?.trim() || city?.name_en?.trim() || city?.name_ky?.trim() || "Бишкек");
  const ky = (city?.name_ky?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_en?.trim() || "Бишкек");
  const en = (city?.name_en?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_ky?.trim() || "Bishkek");
  if (locale === "ky") return ky;
  if (locale === "en") return en;
  return ru;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;

  const BASE = "https://clean.kg";

  const rawCity = sp?.city;
  const cityFromQuery = Array.isArray(rawCity) ? rawCity[0] : rawCity;

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  const cities = await fetchCities();

  const slugify = (s?: string) =>
    (s || "").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

  const resolveCityByAny = (val?: string) => {
    if (!val) return undefined;
    const needle = slugify(val);
    if (/^\d+$/.test(val)) {
      const byId = cities.find((c) => c.id === Number(val));
      if (byId) return byId;
    }
    const bySlug = cities.find((c) => c.slug && slugify(c.slug) === needle);
    if (bySlug) return bySlug;
    const byName = cities.find((c) =>
      [c.name, c.name_ru, c.name_ky, c.name_en]
        .filter(Boolean)
        .some((n) => slugify(String(n)) === needle)
    );
    return byName;
  };

  const cityFromCookie = resolveCityFromCookie(cities, cityCookie);

  const fallbackCity =
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) ||
    cities[0];

  // 2) итоговый город: ?city -> cookie -> дефолт
  const selectedCity =
    resolveCityByAny(cityFromQuery) ??
    cityFromCookie ??
    fallbackCity;

  const cityRu = cityNameByLocale(selectedCity, "ru");
  const cityKy = cityNameByLocale(selectedCity, "ky");
  const cityEn = cityNameByLocale(selectedCity, "en");

  const TITLE = {
    ru: `Все клининговые услуги в городе ${cityRu} – Генеральная уборка, мойка окон, химчистка, дезинфекция`,
    ky: `${cityKy} шаарындагы бардык клининг кызматтары – Генералдык тазалоо, терезе жуу, химтазалоо, дезинфекция`,
    en: `All cleaning services in ${cityEn} – Deep cleaning, window washing, dry cleaning, disinfection`,
  }[locale];

  const DESCRIPTION = {
    ru: `Онлайн-платформа для заказа клининговых услуг в городе ${cityRu} и Кыргызстане: уборка, химчистка, мойка окон, дезинфекция для всех типов помещений`,
    ky: `${cityKy} шаарында жана Кыргызстан боюнча клининг кызматтарын онлайн заказ кылуу: тазалоо, химтазалоо, терезе жуу, дезинфекция – бардык түрдөгү жайлар үчүн`,
    en: `Online platform to book cleaning services in ${cityEn} and across Kyrgyzstan: cleaning, dry cleaning, window washing, disinfection for all types of premises`,
  }[locale];

  const HREF_BASE = {
    ru: `${BASE}/ru/all-cleaning-services`,
    ky: `${BASE}/ky/all-cleaning-services`,
    en: `${BASE}/en/all-cleaning-services`,
  }[locale];

  const cityParam = selectedCity?.slug || String(selectedCity?.id ?? "");
  const canonical = cityParam ? `${HREF_BASE}?city=${encodeURIComponent(cityParam)}` : HREF_BASE;

  const hrefFor = (l: Locale) => {
    const base = `${BASE}/${l}/all-cleaning-services`;
    return cityParam ? `${base}?city=${encodeURIComponent(cityParam)}` : base;
  };

  const hasQuery = Object.keys(sp || {}).length > 0;
  const OG_IMAGE = `${BASE}/openGraph.png`;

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
      locale: locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US",
      images: [{ url: OG_IMAGE }],
    },
    twitter: {
      card: "summary",
      title: TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },
    robots: hasQuery
      ? { index: false, follow: true, googleBot: { index: false, follow: true, "max-image-preview": "large" } }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

export default async function Page(
  { params }: { params: Promise<Params> }
) {
  const { locale } = await params;

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  const cities = await fetchCities();

  const cityFromCookie = resolveCityFromCookie(cities, cityCookie);
  const defaultCity =
    cities.find((c) =>
      ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || "").trim())
    ) || cities[0];

  const selectedCity = cityFromCookie ?? defaultCity;

  const initialCityId = selectedCity?.id ?? null;

  const selectedCityNames = selectedCity
    ? {
      ru: selectedCity.name_ru || selectedCity.name || "",
      ky: selectedCity.name_ky || selectedCity.name || "",
      en: selectedCity.name_en || selectedCity.name || "",
    }
    : { ru: "", ky: "", en: "" };

  const initialCitySlug = selectedCity?.slug || null;

  let initialServices: AllServiceType[] = [];
  try {
    const res = await fetch(`${API}/directories/services-all/`, {
      next: { revalidate: 60 },
      headers: { accept: "application/json" },
    });
    if (res.ok) {
      const json = (await res.json()) as { results: AllServiceType[] };
      initialServices = json?.results ?? [];
    }
  } catch { }

  return (
    <>
      <CityMetaSync page="all-services" />
      <AllServicesClient
        locale={locale}
        initialCityId={initialCityId}
        initialCityName={selectedCityNames[locale] || null}
        selectedCityNames={selectedCityNames}
        initialServices={initialServices}
        initialCitySlug={initialCitySlug}
      />
    </>
  );
}