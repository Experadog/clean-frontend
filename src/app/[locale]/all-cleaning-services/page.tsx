import type { AllServiceType } from "@/app/types";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import AllServicesClient from "./AllServicesClient";

export const dynamic = "force-dynamic";

const API =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://api.v1.clean.kg/api/v1";

type Locale = "ru" | "ky" | "en";
type Params = { locale: Locale };

interface ServicesAllResponse {
  results: AllServiceType[];
}

export async function generateMetadata(
  { params }: { params: Promise<Params> }
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations();

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  let cityName = "Бишкек";
  if (cityCookie) {
    try {
      const parsed = JSON.parse(cityCookie) as { id?: number; name?: string };
      cityName = parsed?.name ?? cityName;
    } catch { }
  }

  const base = "https://clean.kg";
  const href = `${base}/${locale}/all-cleaning-services`;

  return {
    title: t("allServicesPageTitle", { city: cityName }),
    description: t("allServicesPageDescription", { city: cityName }),
    alternates: {
      canonical: href,
      languages: {
        ru: `${base}/ru/all-cleaning-services`,
        ky: `${base}/ky/all-cleaning-services`,
        en: `${base}/en/all-cleaning-services`,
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
    robots: { index: true, follow: true },
  };
}

export default async function Page(
  { params }: { params: Promise<Params> }
) {
  const { locale } = await params;

  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  let initialCityId: number | null = null;
  let initialCityName: string | null = null;

  if (cityCookie) {
    try {
      const parsed = JSON.parse(cityCookie) as { id?: number; name?: string };
      initialCityId = parsed?.id ?? null;
      initialCityName = parsed?.name ?? null;
    } catch { }
  }

  let initialServices: AllServiceType[] = [];
  try {
    const res = await fetch(`${API}/directories/services-all/`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = (await res.json()) as ServicesAllResponse;
      initialServices = json?.results ?? [];
    }
  } catch { }

  return (
    <AllServicesClient
      locale={locale}
      initialCityId={initialCityId}
      initialCityName={initialCityName}
      initialServices={initialServices}
    />
  );
}