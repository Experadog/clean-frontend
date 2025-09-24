import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import Blog from "@/components/Blog/Blog";
import ServerCategories from "@/components/CategoryServices/ServerCategories";
import Footer from "@/components/Footer/Footer";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import MainSearch from "@/components/MainSearch/MainSearch";
import NewTitle from "@/components/NewTitle/NewTitle";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
import CityMetaSync from "@/components/Seo/CityMetaSync";
import TopCompaniesServer from "@/components/TopCompanies/TopCompaniesServer";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AllServiceType } from "../types";

export const revalidate = 60;

const API =
  (process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")) ||
  "https://api.v1.clean.kg/api/v1";

type City = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  slug?: string;
};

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

function resolveCityFromCookie(cities: City[], cookieValue?: string): City | undefined {
  if (!cookieValue) return undefined;
  try {
    const parsed = JSON.parse(cookieValue) as { id?: number; name?: string };
    if (typeof parsed?.id === "number") return cities.find((c) => c.id === parsed.id);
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

function cityNameByLocale(city?: City, locale: string = "ru"): string {
  const ru = (city?.name_ru?.trim() || city?.name?.trim() || city?.name_en?.trim() || city?.name_ky?.trim() || "Бишкек");
  const ky = (city?.name_ky?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_en?.trim() || "Бишкек");
  const en = (city?.name_en?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_ky?.trim() || "Bishkek");
  if (locale === "ky") return ky;
  if (locale === "en") return en;
  return ru;
}

const toSlug = (s?: string) =>
  (s || "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export async function generateMetadata(
  {
    params,
    searchParams,
  }: {
    params: Promise<{ locale: "ru" | "ky" | "en" }>
    searchParams: Promise<Record<string, string | string[] | undefined>>;
  }
): Promise<Metadata> {
  const { locale } = await params;
  const sp = (await searchParams) ?? {};

  const raw = sp.city;
  const cityFromQuery = Array.isArray(raw) ? raw[0] : raw;

  const SITE_URL = ("https://clean.kg").replace(/\/+$/, "");
  const HREF_BASE = {
    ru: `${SITE_URL}/ru/`,
    ky: `${SITE_URL}/ky/`,
    en: `${SITE_URL}/en/`,
  }[locale];

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  const cities = await fetchCities();
  const defaultCity =
    cities.find((c) => ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())) ||
    cities[0];

  const city =
    (cityFromQuery
      ? (() => {
        const needle = cityFromQuery.trim().toLowerCase();
        return (
          cities.find((c) => `${c.id}` === needle) ||
          cities.find((c) => (c.slug || "").toLowerCase() === needle) ||
          cities.find((c) =>
            [c.name, c.name_ru, c.name_ky, c.name_en]
              .filter(Boolean)
              .some((n) => (n as string).trim().toLowerCase() === needle)
          )
        );
      })()
      : undefined) ||
    resolveCityFromCookie(cities, cityCookie) ||
    defaultCity;

  const cityRu = cityNameByLocale(city, "ru");
  const cityKy = cityNameByLocale(city, "ky");
  const cityEn = cityNameByLocale(city, "en");

  const TITLE = {
    ru: `Профессиональная уборка квартир и домов в ${cityRu} | низкие цены | Clean.kg`,
    ky: `Батирлерди жана үйлөрдү ${cityKy} шаарында профессионалдуу тазалоо | арзан баалар | Clean.kg`,
    en: `Professional apartment and house cleaning in ${cityEn} | low prices | Clean.kg`,
  }[locale];

  const DESCRIPTION = {
    ru: `⭐ Профессиональная уборка квартир, домов и офисов в ${cityRu} | Clean.kg – ваш клининговый сервис в ${cityRu}!`,
    ky: `⭐ Батирлерди, үйлөрдү жана кеңселерди ${cityKy} шаарында профессионалдуу тазалоо | Clean.kg – сиздин клининг сервисиңиз ${cityKy} шаарында!`,
    en: `⭐ Professional cleaning of apartments, houses and offices in ${cityEn} | Clean.kg — your cleaning service in ${cityEn}, Kyrgyzstan!`,
  }[locale];

  const canonical = cityFromQuery
    ? `${HREF_BASE}?city=${encodeURIComponent(cityFromQuery)}`
    : HREF_BASE;

  const OG_IMAGE = `${SITE_URL}/openGraph.png`;

  return {
    metadataBase: new URL(SITE_URL),
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
      canonical,
      languages: {
        ru: `${SITE_URL}/ru/`,
        ky: `${SITE_URL}/ky/`,
        en: `${SITE_URL}/en/`,
        "x-default": `${SITE_URL}/ru/`,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
      shortcut: ["/favicon.ico"],
    },
    manifest: "/site.webmanifest",

    openGraph: {
      type: "website",
      url: canonical,
      title: TITLE,
      description: DESCRIPTION,
      siteName: "Clean.kg",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Clean.kg" }],
      locale: locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US",
    },

    twitter: {
      card: "summary",
      title: TITLE,
      description: DESCRIPTION,
      images: [OG_IMAGE],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}


async function getAllServices(): Promise<AllServiceType[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/directories/services-all/`, {
    next: { revalidate: 300 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json?.results) ? json.results : [];
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "ru" | "ky" | "en" }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;

  const rawCity = sp.city ? (Array.isArray(sp.city) ? sp.city[0] : sp.city) : undefined;
  if (!rawCity) {
    const cookieStore = await cookies();
    const cityCookie = cookieStore.get("selected_city")?.value;

    const cities = await fetchCities();
    const defaultCity =
      cities.find((c) =>
        ["Бишкек", "Bishkek"].includes((c.name_ru || c.name_en || c.name || "").trim())
      ) || cities[0];

    const resolvedCity =
      resolveCityFromCookie(cities, cityCookie) || defaultCity;

    const slug =
      resolvedCity?.slug ||
      toSlug(resolvedCity?.name_ru || resolvedCity?.name_ky || resolvedCity?.name_en || resolvedCity?.name || "");

    if (slug) {
      redirect(`/${locale}?city=${encodeURIComponent(slug)}`);
    }
  }

  const allServices = await getAllServices();

  return (
    <>
      <CityMetaSync page="home" />

      <div className="container">
        <div className="tablet:hidden py-8">
          <NewTitle />
        </div>

        <MainSearch allServices={allServices} />

        <div className="hidden tablet:flex justify-center py-6">
          <NewTitle />
        </div>
      </div>
      <Suspense fallback={null}>
        <ServerCategories />
      </Suspense>

      <Suspense fallback={null}>
        <TopCompaniesServer />
      </Suspense>

      <HowItIsWork />
      <Progress />

      <Suspense fallback={null}>
        <AllServices />
      </Suspense>

      <QuestionsAnswers />
      <Blog />
      <Action />
      <Footer />
    </>
  );
}
