import type { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import { cookies } from "next/headers";
import CleaningCompaniesClient from "./CleaningCompaniesClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  const cityCookie = (await cookies()).get("selected_city")?.value;
  let cityName = "Бишкек";
  if (cityCookie) {
    try {
      const parsed = JSON.parse(cityCookie);
      cityName = parsed?.name ?? cityName;
    } catch { }
  }
  return {
    title: t("companyListPageTitle", { city: cityName }),
    description: t("companyListPageDescription", { city: cityName }),
    alternates: {
      canonical: `https://clean.kg/ru/cleaning-companies`,
      languages: {
        'ru': 'https://clean.kg/ru/cleaning-companies',
        'ky': 'https://clean.kg/ky/cleaning-companies',
        'en': 'https://clean.kg/en/cleaning-companies',
      },
    },
    openGraph: {
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
      url: `https://clean.kg/ru/cleaning-companies`,
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title: t("companyListPageTitle", { city: cityName }),
      description: t("companyListPageDescription", { city: cityName }),
    },
  };
}

export default async function Page() {
  const cookieStore = await cookies();
  const cityCookie = cookieStore.get("selected_city")?.value;

  let initialCityId: number | null = null;
  let initialCityName: string | null = null;
  if (cityCookie) {
    try {
      const parsed = JSON.parse(cityCookie);
      initialCityId = parsed?.id ?? null;
      initialCityName = parsed?.name ?? null;
    } catch { }
  }
  return <CleaningCompaniesClient initialCityId={initialCityId} initialCityName={initialCityName} />;
}