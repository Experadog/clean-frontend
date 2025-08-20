import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { StaticImageData } from "next/image";
import Company from "./company/company";
import type { City, DetailCompany } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://clean.kg";
const SITE_NAME = "Clean.kg";

async function fetchCompany(slug: string): Promise<DetailCompany | undefined> {
  if (!API_URL) return undefined;
  const res = await fetch(`${API_URL}/companies/${slug}/`, {
    next: { revalidate: 60 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return undefined;
  return (await res.json()) as DetailCompany;
}

function toOgUrl(input?: string | StaticImageData): string | undefined {
  if (!input) return undefined;
  const src = typeof input === "string" ? input : input.src;
  try {
    return new URL(src, SITE_URL).toString();
  } catch {
    return typeof src === "string" ? src : undefined;
  }
}

function cleanText(input?: string): string | undefined {
  if (!input) return undefined;
  const txt = input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return txt || undefined;
}

function truncate160(input?: string): string | undefined {
  if (!input) return undefined;
  return input.length > 160 ? `${input.slice(0, 157)}…` : input;
}

function pickLocalizedDescription(
  company: DetailCompany | undefined,
  locale: string
): string | undefined {
  if (!company) return undefined;
  const rec = company as Record<string, unknown>;
  const key = `description_${locale}`;
  const v = rec[key];
  if (typeof v === "string" && v.trim()) return v;
  if (typeof company.description_ru === "string" && company.description_ru.trim()) return company.description_ru;
  if (typeof company.description_en === "string" && company.description_en.trim()) return company.description_en;
  if (typeof company.description === "string" && company.description.trim()) return company.description;
  return undefined;
}

function pickLocalizedCity(
  company: DetailCompany | undefined,
  localeRaw: string
): string | undefined {
  if (!company?.city) return undefined;

  const city = company.city as City;

  const locale = (localeRaw || 'ru').toLowerCase().split('-')[0] as 'ru' | 'ky' | 'en';

  const keyMap: Record<typeof locale, keyof City> = {
    ru: 'name_ru',
    ky: 'name_ky',
    en: 'name_en',
  };

  const key = keyMap[locale] ?? 'name_ru';
  const val = city[key];

  if (typeof val === 'string' && val.trim()) return val;

  // fallbacks по приоритету
  if (city.name_ru?.trim()) return city.name_ru;
  if (city.name_ky?.trim()) return city.name_ky;
  if (city.name_en?.trim()) return city.name_en;
  if (city.name?.trim()) return city.name;

  return undefined;
}

function extractSameAs(company?: DetailCompany): string[] | undefined {
  const raw = (company as { social_network?: unknown })?.social_network;
  if (!Array.isArray(raw)) return undefined;

  const links: string[] = [];
  for (const item of raw) {
    if (item && typeof item === "object") {
      const link = (item as Record<string, unknown>).link;
      if (typeof link === "string" && /^https?:\/\//i.test(link)) {
        links.push(link);
      }
    }
  }
  return links.length ? links : undefined;
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const locale = await getLocale().catch(() => "ru");
  const { slug } = await params;
  const company = await fetchCompany(slug);

  const cityName = pickLocalizedCity(company, locale) || "";

  const title = company?.name
    ? `${company.name}: уборка квартир, домов и коммерческих помещений в городе ${cityName || "вашем городе"}`
    : "Клининговые услуги в Кыргызстане — Clean.kg";

  const descRaw = pickLocalizedDescription(company, locale);
  const description = truncate160(cleanText(descRaw));

  const url = `${SITE_URL}/${locale}/cleaning-companies/${slug}`;
  const ogLogo = toOgUrl(company?.logo);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/cleaning-companies/${slug}`,
        ky: `${SITE_URL}/ky/cleaning-companies/${slug}`,
        en: `${SITE_URL}/en/cleaning-companies/${slug}`,
        "x-default": `${SITE_URL}/ky/cleaning-companies/${slug}`,
      },
    },
    openGraph: {
      siteName: SITE_NAME,
      title,
      description: description ?? undefined,
      type: "website",
      url,
      images: ogLogo
        ? [{ url: ogLogo, alt: `${company?.name ?? "Компания"} — логотип` }]
        : undefined,
      locale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description ?? undefined,
      images: ogLogo ? [ogLogo] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export default async function Page(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const initialCompany = await fetchCompany(slug);
  const locale = await getLocale().catch(() => "ru");
  const ogLogo = toOgUrl(initialCompany?.logo);

  const telephones =
    initialCompany?.company_numbers
      ?.map((n) => n?.phone_number)
      .filter((p): p is string => typeof p === "string" && p.trim().length > 0) ?? [];

  const sameAs = extractSameAs(initialCompany);

  const localBusiness = initialCompany
    ? {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: initialCompany.name,
      description: cleanText(pickLocalizedDescription(initialCompany, locale)),
      image: ogLogo || undefined,
      logo: ogLogo || undefined,
      url: `${SITE_URL}/${locale}/cleaning-companies/${slug}`,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${SITE_URL}/${locale}/cleaning-companies/${slug}`,
      },
      address: initialCompany.address
        ? {
          "@type": "PostalAddress",
          streetAddress: initialCompany.address,
        }
        : undefined,
      telephone: telephones.length ? telephones : undefined,
      sameAs,
    }
    : null;

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: `${SITE_URL}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Клининговые компании",
        item: `${SITE_URL}/${locale}/cleaning-companies`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: initialCompany?.name ?? "Company",
        item: `${SITE_URL}/${locale}/cleaning-companies/${slug}`,
      },
    ],
  };

  return (
    <>
      {localBusiness && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <Company slug={slug} initialCompany={initialCompany ?? undefined} />
    </>
  );
}