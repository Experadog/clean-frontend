import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { StaticImageData } from "next/image";
import { redirect } from "next/navigation";
import Company from "./company/company";
import type { City, DetailCompany } from "./types";

export const dynamic = "force-dynamic";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1").replace(/\/$/, "");
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://clean.kg";
const SITE_NAME = "Clean.kg";

const DEFAULT_LOGO = "/preview_logo_image.png";
const DEFAULT_BANNER = "/preview_background_image.svg";

type Locale = "ru" | "ky" | "en";

function cityNameByLocale(
  city?: { name?: string; name_ru?: string; name_ky?: string; name_en?: string },
  locale: Locale = "ru"
): string {
  const ru = (city?.name_ru?.trim() || city?.name?.trim() || city?.name_en?.trim() || city?.name_ky?.trim() || "Бишкек");
  const ky = (city?.name_ky?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_en?.trim() || "Бишкек");
  const en = (city?.name_en?.trim() || city?.name?.trim() || city?.name_ru?.trim() || city?.name_ky?.trim() || "Bishkek");
  if (locale === "ky") return ky;
  if (locale === "en") return en;
  return ru;
}

async function fetchWithRetry<T>(
  url: string,
  init: RequestInit & { timeoutMs?: number; retries?: number } = {}
): Promise<{ ok: true; data: T } | { ok: false; status?: number }> {
  const { timeoutMs = 12000, retries = 2, ...rest } = init;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { accept: "application/json", ...(rest.headers || {}) },
        next: { revalidate: 60 },
        signal: ctrl.signal,
        ...rest,
      });
      clearTimeout(timer);

      if (res.ok) {
        const json = (await res.json()) as T;
        return { ok: true, data: json };
      }
      return { ok: false, status: res.status };
    } catch {
      clearTimeout(timer);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 250 * Math.pow(2, attempt)));
        continue;
      }
      return { ok: false };
    }
  }
  return { ok: false };
}

async function fetchCompany(slug: string): Promise<DetailCompany | undefined> {
  if (!API_URL || !slug) return undefined;
  const url = `${API_URL}/companies/${encodeURIComponent(slug)}/`;
  const res = await fetchWithRetry<DetailCompany>(url, { timeoutMs: 12000, retries: 2 });
  if (!res.ok) {
    if (res.status === 404) return undefined;
    return undefined;
  }
  return res.data;
}

function absolutizeMedia(input?: string | StaticImageData | null): string {
  const raw = !input ? "" : typeof input === "string" ? input : input.src;
  if (!raw) return DEFAULT_LOGO;

  try {
    const u = new URL(raw);
    if (u.protocol === "http:") u.protocol = "https:";
    return u.toString();
  } catch {
    try {
      const base = (process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1").replace(/\/$/, "");
      const u = new URL(raw.replace(/^\/+/, "/"), base + "/");
      if (u.protocol === "http:") u.protocol = "https:";
      return u.toString();
    } catch {
      return DEFAULT_LOGO;
    }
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
  const { slug } = await params;
  const locale = (await getLocale().catch(() => "ru")) as Locale;
  const t = await getTranslations({ locale });

  const company = await fetchCompany(slug);

  const defaultTitle = "Клининговые услуги в Кыргызстане — Clean.kg";
  const defaultDescription = company?.description;

  if (!company) {
    return {
      metadataBase: new URL(SITE_URL),
      title: defaultTitle,
      description: defaultDescription,
      openGraph: undefined,
      twitter: undefined,
      robots: {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false, "max-image-preview": "none" },
      },
    };
  }

  const cityName = cityNameByLocale(company.city as City, locale);
  const descRaw = pickLocalizedDescription(company, locale) ?? company.description ?? "";
  const descPlain = cleanText(descRaw) || "";

  const fallbackTitle = {
    ru: `${company.name || "Clean.kg"}: ${descPlain} в городе ${cityName} | Clean.kg`,
    ky: `${company.name || "Clean.kg"}: ${descPlain} ${cityName} шаарында | Clean.kg`,
    en: `${company.name || "Clean.kg"}: ${descPlain} in ${cityName} | Clean.kg`,
  }[locale as Locale];

  const fallbackDescription = {
    ru: `${descPlain} в городе ${cityName}`,
    ky: `${descPlain} ${cityName} шаарында`,
    en: `${descPlain} in ${cityName}`,
  }[locale as Locale];

  const rawTitle = t("companyPageTitle", {
    name: company.name ?? "",
    description: descPlain,
    city: cityName,
  });
  const rawDescriptionText = t("companyPageDescription", {
    name: company.name ?? "",
    description: descPlain,
    city: cityName,
  });

  const isMissing = (val: string, key: string) =>
    !val || val === key || val === `seo.${key}`;

  const title = isMissing(rawTitle, "companyPageTitle") ? fallbackTitle : rawTitle;
  const descriptionText = isMissing(rawDescriptionText, "companyPageDescription")
    ? fallbackDescription
    : rawDescriptionText;

  const description = truncate160(cleanText(descriptionText)) ?? defaultDescription;

  const url = `${SITE_URL}/${locale}/cleaning-companies/${slug}`;
  const ogLogo = absolutizeMedia(company.logo);
  const ogLocale = locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US";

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
        "x-default": `${SITE_URL}/ru/cleaning-companies/${slug}`,
      },
    },
    openGraph: {
      siteName: SITE_NAME,
      title,
      description,
      type: "website",
      url,
      images: ogLogo ? [{ url: ogLogo, alt: `${company.name} — логотип` }] : undefined,
      locale: ogLocale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogLogo ? [ogLogo] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function Page(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;


  const locale = await getLocale().catch(() => "ru");

  const initialCompanyRaw = await fetchCompany(slug);
  if (!initialCompanyRaw) {
    redirect(`/${locale}`);
  }

  const initialCompany: DetailCompany = {
    ...initialCompanyRaw,
    logo: absolutizeMedia(initialCompanyRaw.logo) || DEFAULT_LOGO,
    background_photo: absolutizeMedia(initialCompanyRaw.background_photo) || DEFAULT_BANNER,
  };

  const ogLogo = absolutizeMedia(initialCompany.logo);
  const telephones =
    initialCompany.company_numbers
      ?.map((n) => n?.phone_number)
      .filter((p): p is string => typeof p === "string" && p.trim().length > 0) ?? [];
  const sameAs = extractSameAs(initialCompany);

  const localBusiness = {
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
      ? { "@type": "PostalAddress", streetAddress: initialCompany.address }
      : undefined,
    telephone: telephones.length ? telephones : undefined,
    sameAs,
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/${locale}` },
      { "@type": "ListItem", position: 2, name: "Клининговые компании", item: `${SITE_URL}/${locale}/cleaning-companies` },
      { "@type": "ListItem", position: 3, name: initialCompany.name, item: `${SITE_URL}/${locale}/cleaning-companies/${slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <Company slug={slug} initialCompany={initialCompany} />
    </>
  );
}