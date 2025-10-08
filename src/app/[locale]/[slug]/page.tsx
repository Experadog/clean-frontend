import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import type { StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import Company from "./company/company";
import type { City, DetailCompany } from "./types";

export const dynamic = "force-dynamic";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1").replace(/\/$/, "");
const SITE_URL = "https://clean.kg";
const SITE_NAME = "Clean.kg";

const DEFAULT_LOGO = "/preview_logo_image.png";
const DEFAULT_BANNER = "/preview_background_image.svg";

type Locale = "ru" | "ky" | "en";

type DetailCompanyLocalized = DetailCompany & {
  description?: string;
  description_ru?: string;
  description_en?: string;
  description_ky?: string;
};

function getDescByLocale(
  company: DetailCompanyLocalized,
  locale: Locale
): string | undefined {
  const map: Record<Locale, string | undefined> = {
    ru: company.description_ru,
    ky: company.description_ky,
    en: company.description_en,
  };
  const v = map[locale];
  return v && v.trim() ? v : undefined;
}

function pickDescriptionExact(
  company?: DetailCompanyLocalized,
  locale?: Locale
): string | undefined {
  if (!company || !locale) return undefined;
  return getDescByLocale(company, locale);
}

function pickDescriptionBest(
  company?: DetailCompanyLocalized,
  locale?: Locale
): string | undefined {
  if (!company) return undefined;
  const order: Locale[] = [locale ?? "ru", "ru", "en", "ky"];
  for (const l of order) {
    const v = getDescByLocale(company, l);
    if (v) return v;
  }
  return company.description?.trim() || undefined;
}

function shortLocale(loc: string | undefined): Locale {
  const s = (loc || "ru").toLowerCase().split("-")[0];
  return (s === "ru" || s === "ky" || s === "en") ? s : "ru";
}

async function getCompanyBase() {
  const h = await headers();

  const xfHost = h.get("x-forwarded-host");
  const hostHdr = h.get("host");
  const rawHost = (xfHost ?? hostHdr ?? "clean.kg").split(",")[0].trim();
  const hostNoPort = rawHost.replace(/:\d+$/, "");

  const isCleanKgTenant =
    /\.clean\.kg$/i.test(hostNoPort) && !/^(?:www\.)?clean\.kg$/i.test(hostNoPort);
  const isLocalTenant = /^[^.]+\.localhost(?::\d+)?$/i.test(rawHost);
  const isTenant = isCleanKgTenant || isLocalTenant;

  const xfProto = (h.get("x-forwarded-proto") ?? "https").split(",")[0].trim().toLowerCase();

  const proto =
    /clean\.kg$/i.test(hostNoPort) ? "https" :
      isLocalTenant ? (xfProto || "http") :
        (xfProto || "https");

  const hostForBase = isLocalTenant ? rawHost : hostNoPort;
  const base = `${proto}://${hostForBase}`;

  return { base, isTenant };
}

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
  if (!raw) return `${SITE_URL}${DEFAULT_LOGO}`;

  try {
    const u = new URL(raw);
    if (u.protocol === "http:") u.protocol = "https:";
    return u.toString();
  } catch {
    if (raw.startsWith("/")) {
      return `${SITE_URL}${raw}`;
    }

    try {
      const base = (process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1").replace(/\/$/, "");
      const u = new URL(raw.replace(/^\/+/, "/"), base + "/");
      if (u.protocol === "http:") u.protocol = "https:";
      return u.toString();
    } catch {
      return `${SITE_URL}${DEFAULT_LOGO}`;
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
  { params }: { params: Promise<{ locale: string; slug: string }> }
): Promise<Metadata> {
  const { slug, locale: routeLocale } = await params;
  const locale = shortLocale(routeLocale);                 // ← из URL
  const t = await getTranslations({ locale });

  const company = await fetchCompany(slug);

  const defaultTitle = "Клининговые услуги в Кыргызстане — Clean.kg";
  const defaultDescription = "Сравнивайте клининговые компании, выбирайте услуги и оформляйте заказ на Clean.kg.";

  if (!company) {
    return {
      metadataBase: new URL(SITE_URL),
      title: defaultTitle,
      description: defaultDescription,
      robots: {
        index: false, follow: false,
        googleBot: { index: false, follow: false, "max-image-preview": "none" },
      },
    };
  }

  const cityName = cityNameByLocale(company.city as City, locale);

  const descExact = cleanText(pickDescriptionExact(company, locale)) || "";
  const metaDescRaw = pickDescriptionBest(company, locale) ?? "";
  const metaDesc = truncate160(cleanText(metaDescRaw)) ?? undefined;

  const fallbackTitle = {
    ru: `${company.name}${descExact ? `: ${descExact}` : ""} в городе ${cityName} | Clean.kg`,
    ky: `${company.name}${descExact ? `: ${descExact}` : ""} ${cityName} шаарында | Clean.kg`,
    en: `${company.name}${descExact ? `: ${descExact}` : ""} in ${cityName} | Clean.kg`,
  }[locale];

  const fallbackDescription = {
    ru: (truncate160(cleanText(`${descExact || company.name || ""} в городе ${cityName}`)) ?? metaDesc ?? defaultDescription),
    ky: (truncate160(cleanText(`${descExact || company.name || ""} ${cityName} шаарында`)) ?? metaDesc ?? defaultDescription),
    en: (truncate160(cleanText(`${descExact || company.name || ""} in ${cityName}`)) ?? metaDesc ?? defaultDescription),
  }[locale];

  const rawTitle = t("companyPageTitle", {
    name: company.name ?? "", description: descExact, city: cityName,
  });
  const rawDescriptionText = t("companyPageDescription", {
    name: company.name ?? "", description: descExact, city: cityName,
  });
  const isMissing = (val: string, key: string) => !val || val === key || val === `seo.${key}`;

  const title = cleanText(isMissing(rawTitle, "companyPageTitle") ? fallbackTitle : rawTitle) || fallbackTitle;
  const description = truncate160(
    cleanText(isMissing(rawDescriptionText, "companyPageDescription") ? fallbackDescription : rawDescriptionText)
  ) || metaDesc || defaultDescription;

  const { base, isTenant } = await getCompanyBase();

  const canonical = isTenant
    ? `${base}/${locale}`
    : `${SITE_URL}/${locale}/cleaning-companies/${slug}`;

  const languages = isTenant
    ? {
      ru: `${base}/ru`,
      ky: `${base}/ky`,
      en: `${base}/en`,
      "x-default": `${base}/ru`,
    }
    : {
      ru: `${SITE_URL}/ru/cleaning-companies/${slug}`,
      ky: `${SITE_URL}/ky/cleaning-companies/${slug}`,
      en: `${SITE_URL}/en/cleaning-companies/${slug}`,
      "x-default": `${SITE_URL}/ru/cleaning-companies/${slug}`,
    };

  const ogLogo = absolutizeMedia(company.logo);
  const ogLocale = locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US";

  return {
    metadataBase: new URL(isTenant ? base : SITE_URL),
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      siteName: SITE_NAME,
      title,
      description,
      type: "website",
      url: canonical,
      images: [{ url: ogLogo, alt: `${company.name} — логотип` }],
      locale: ogLocale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogLogo],
    },
    robots: {
      index: true, follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" }
    },
  };
}

export default async function Page(
  { params }: { params: Promise<{ locale: string; slug: string }> }
) {
  const { slug, locale: routeLocale } = await params;
  const locale = shortLocale(routeLocale);

  const initialCompanyRaw = await fetchCompany(slug);
  if (!initialCompanyRaw) {
    notFound();
  }

  const initialCompany: DetailCompany = {
    ...initialCompanyRaw,
    logo: absolutizeMedia(initialCompanyRaw.logo) || DEFAULT_LOGO,
    background_photo: absolutizeMedia(initialCompanyRaw.background_photo) || DEFAULT_BANNER,
  };

  const ogLogo = absolutizeMedia(initialCompany.logo);
  const telephones =
    initialCompany.company_numbers?.map(n => n?.phone_number)
      .filter((p): p is string => typeof p === "string" && p.trim().length > 0) ?? [];
  const sameAs = extractSameAs(initialCompany);

  const { base, isTenant } = await getCompanyBase();
  const canonical = isTenant ? `${base}/${locale}` : `${SITE_URL}/${locale}/cleaning-companies/${slug}`;

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: initialCompany.name,
    description: cleanText(pickDescriptionExact(initialCompany, locale)),
    image: ogLogo || undefined,
    logo: ogLogo || undefined,
    url: canonical,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    address: initialCompany.address ? { "@type": "PostalAddress", streetAddress: initialCompany.address } : undefined,
    telephone: telephones.length ? telephones : undefined,
    sameAs,
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: isTenant ? `${base}/${locale}` : `${SITE_URL}/${locale}` },
      { "@type": "ListItem", position: 2, name: "Клининговые компании", item: `${SITE_URL}/${locale}/cleaning-companies` },
      { "@type": "ListItem", position: 3, name: initialCompany.name, item: canonical },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <Company slug={slug} initialCompany={initialCompany} />
    </>
  );
}