import type { AllServiceType } from "@/app/types";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { City } from "../[slug]/types";
import AllServicesClient from "./AllServicesClient";

export const dynamic = "force-dynamic";

const API =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://api.v1.clean.kg/api/v1";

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

// локализованный вывод имени города
function localizeCityName(city: City | undefined, locale: Locale): string | null {
  if (!city) return null;
  const map: Record<Locale, keyof City> = { ru: "name_ru", ky: "name_ky", en: "name_en" };
  const key = map[locale];
  const byLocale = (city[key] as string | undefined)?.trim();
  if (byLocale) return byLocale;
  // фолбэки
  if (city.name_ru?.trim()) return city.name_ru.trim();
  if (city.name_ky?.trim()) return city.name_ky.trim();
  if (city.name_en?.trim()) return city.name_en.trim();
  if (city.name?.trim()) return city.name.trim();
  return null;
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
  } catch {
    // игнорируем невалидный JSON
  }
  return undefined;
}

export async function generateMetadata(
  { params, searchParams }: { params: Promise<Params>, searchParams: Promise<Record<string, string | string[] | undefined>> }
): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations();

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;
  const hasQuery = Object.keys(sp || {}).length > 0;

  const cities = await fetchCities();

  const cityFromCookie = resolveCityFromCookie(cities, cityCookie);
  const defaultCity =
    cities.find((c) =>
      ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || "").trim())
    ) || cities[0];

  const cityName =
    localizeCityName(cityFromCookie ?? defaultCity, locale) || "Бишкек";

  const base = "https://clean.kg";
  const href = `${base}/${locale}/all-cleaning-services`;

  return {
    metadataBase: new URL(base),

    title: t("allServicesPageTitle", { city: cityName }),
    description: t("allServicesPageDescription", { city: cityName }),

    alternates: {
      canonical: href,
      languages: {
        ru: `${base}/ru/all-cleaning-services`,
        ky: `${base}/ky/all-cleaning-services`,
        en: `${base}/en/all-cleaning-services`,
        "x-default": `${base}/ky/all-cleaning-services`,
      },
    },

    openGraph: {
      title: t("allServicesPageTitle", { city: cityName }),
      description: t("allServicesPageDescription", { city: cityName }),
      url: href,
      type: "website",
      locale,
    },
    twitter: {
      card: "summary",
      title: t("allServicesPageTitle", { city: cityName }),
      description: t("allServicesPageDescription", { city: cityName }),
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
    <AllServicesClient
      locale={locale}
      initialCityId={initialCityId}
      initialCityName={selectedCityNames[locale] || null}
      selectedCityNames={selectedCityNames}
      initialServices={initialServices}
    />
  );
}