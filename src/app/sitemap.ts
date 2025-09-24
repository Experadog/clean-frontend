// app/sitemap.ts
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export const revalidate = 3600;

const API_RAW = process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1";
const API_URL = API_RAW.replace(/\/+$/, "");

const LOCALES = ["ru", "ky", "en"] as const;
type Locale = (typeof LOCALES)[number];
const X_DEFAULT: Locale = "ru";

type City = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  slug?: string;
};

type Category = {
  id: number;
  slug?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  children?: CategoryChild[];
};

type CategoryChild = {
  id: number;
  slug?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
};

type Service = {
  id: number;
  slug?: string;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
};

type BlogItem = {
  slug?: string;
  updated_at?: string;
  published_date?: string;
};

const s = (v?: string) =>
  (v || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-");

async function getBaseUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "clean.kg";
  const isLocal = /localhost(:\d+)?$/i.test(host);
  const proto = isLocal ? "http" : "https";
  return `${proto}://${host}`.replace(/\/+$/, "");
}

function cityNameByLocale(city: City, locale: Locale): string {
  const ru = city.name_ru?.trim() || city.name?.trim() || city.name_en?.trim() || city.name_ky?.trim() || "Бишкек";
  const ky = city.name_ky?.trim() || city.name?.trim() || city.name_ru?.trim() || city.name_en?.trim() || "Бишкек";
  const en = city.name_en?.trim() || city.name?.trim() || city.name_ru?.trim() || city.name_ky?.trim() || "Bishkek";
  if (locale === "ky") return ky;
  if (locale === "en") return en;
  return ru;
}

const citySlug = (city: City, locale: Locale) => s(city.slug || cityNameByLocale(city, locale));

const catSlug = (c: Category, l: Locale) =>
  c.slug ? s(c.slug) : s((l === "ru" && c.name_ru) || (l === "ky" && c.name_ky) || (l === "en" && c.name_en) || c.name_ru || c.name_ky || c.name_en);

const childSlug = (c: CategoryChild, l: Locale) =>
  c.slug ? s(c.slug) : s((l === "ru" && c.name_ru) || (l === "ky" && c.name_ky) || (l === "en" && c.name_en) || c.name_ru || c.name_ky || c.name_en);

const serviceSlug = (sv: Service, l: Locale) =>
  sv.slug ? s(sv.slug) : s((l === "ru" && sv.name_ru) || (l === "ky" && sv.name_ky) || (l === "en" && sv.name_en) || sv.name_ru || sv.name_ky || sv.name_en || sv.name);

async function fetchCities(): Promise<City[]> {
  try {
    const r = await fetch(`${API_URL}/directories/cities/`, { headers: { accept: "application/json" }, next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const j = (await r.json()) as { results?: City[] };
    return Array.isArray(j.results) ? j.results : [];
  } catch {
    return [];
  }
}

async function fetchAllBlogSlugs(limit = 20000): Promise<Array<{ slug: string; lastmod?: string }>> {
  const out: Array<{ slug: string; lastmod?: string }> = [];
  const pageSize = 200;
  let offset = 0;

  try {
    for (let i = 0; i < Math.ceil(limit / pageSize) + 5; i++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(`${API_URL}/blogs/?limit=${pageSize}&offset=${offset}`, {
        headers: { accept: "application/json" },
        next: { revalidate: 3600 },
        signal: ctrl.signal,
      }).catch(() => undefined);
      clearTimeout(timer);

      if (!res || !res.ok) break;
      const data = (await res.json()) as { results?: BlogItem[]; next?: string | null };

      const items = Array.isArray(data?.results) ? data.results : [];
      for (const it of items) {
        const slug = String(it?.slug || "").trim().toLowerCase();
        if (!slug) continue;
        const lastmod = it.updated_at || it.published_date;
        out.push({ slug, lastmod });
      }

      if (!data?.next) break;
      offset += pageSize;
      if (out.length >= limit) break;
    }
  } catch { }
  return out;
}

async function fetchCategories(): Promise<Category[]> {
  try {
    const r = await fetch(`${API_URL}/directories/categories/`, { headers: { accept: "application/json" }, next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const j = (await r.json()) as { results?: Category[] };
    return Array.isArray(j.results) ? j.results : [];
  } catch {
    return [];
  }
}

async function fetchServices(): Promise<Service[]> {
  try {
    // можно оставить /directories/services/ (короткий справочник)
    const r = await fetch(`${API_URL}/directories/services-all/`, { headers: { accept: "application/json" }, next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const j = (await r.json()) as { results?: Service[] };
    return Array.isArray(j.results) ? j.results : [];
  } catch {
    return [];
  }
}

async function fetchAllCompanySlugs(limit = 20000): Promise<string[]> {
  const seen = new Set<string>();
  const pageSize = 200;
  let offset = 0;
  try {
    for (let i = 0; i < Math.ceil(limit / pageSize) + 5; i++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(`${API_URL}/companies/?limit=${pageSize}&offset=${offset}`, {
        headers: { accept: "application/json" },
        next: { revalidate: 3600 },
        signal: ctrl.signal,
      }).catch(() => undefined);
      clearTimeout(timer);
      if (!res || !res.ok) break;
      const data = (await res.json()) as { results?: Array<{ slug?: string }>; next?: string | null };
      const items = Array.isArray(data?.results) ? data.results : [];
      for (const it of items) {
        const slug = String(it?.slug || "").trim().toLowerCase();
        if (slug) seen.add(slug);
      }
      if (!data?.next) break;
      offset += pageSize;
      if (seen.size >= limit) break;
    }
  } catch { }
  return Array.from(seen);
}

// hreflang: одинаковые пути на разных локалях, когда URL-структура совпадает
function makeAlternatesForSamePath(baseUrl: string, ruPath: string) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    languages[l] = `${baseUrl}${ruPath.replace(/^\/ru(?=\/|$)/, `/${l}`)}`;
  }
  languages["x-default"] = `${baseUrl}${ruPath.replace(/^\/ru(?=\/|$)/, `/${X_DEFAULT}`)}`;
  return { alternates: { languages } as { languages: Record<string, string> } };
}

// hreflang: для набора урлов одной сущности (разные локали — разные урлы)
function makeAlternatesForSubject(urlsByLocale: Record<Locale, string>) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = urlsByLocale[l];
  languages["x-default"] = urlsByLocale[X_DEFAULT];
  return { alternates: { languages } as { languages: Record<string, string> } };
}

// Путь для /cleaning-companies/*
const prettyUrlCompanies = (base: string, l: Locale, nameSlug: string, citySlugStr: string) =>
  `${base}/${l}/cleaning-companies/${nameSlug}-v-gorode-${citySlugStr}`;

// Путь для /all-cleaning-services/*
const prettyUrlServices = (base: string, l: Locale, nameSlug: string, citySlugStr: string) =>
  `${base}/${l}/all-cleaning-services/${nameSlug}-v-gorode-${citySlugStr}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getBaseUrl();
  const now = new Date();

  const out: MetadataRoute.Sitemap = [];

  // 1–3. Корни локалей
  for (const locale of LOCALES) {
    out.push({
      url: `${baseUrl}/${locale}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      ...makeAlternatesForSamePath(baseUrl, "/ru/"),
    });
  }

  // 4–6. /cleaning-companies (без фильтров)
  for (const locale of LOCALES) {
    out.push({
      url: `${baseUrl}/${locale}/cleaning-companies`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
      ...makeAlternatesForSamePath(baseUrl, "/ru/cleaning-companies"),
    });
  }

  // 7–9. /all-cleaning-services (без фильтров)
  for (const locale of LOCALES) {
    out.push({
      url: `${baseUrl}/${locale}/all-cleaning-services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
      ...makeAlternatesForSamePath(baseUrl, "/ru/all-cleaning-services"),
    });
  }

  // 9.1 /blog (список статей) для каждой локали
  for (const locale of LOCALES) {
    out.push({
      url: `${baseUrl}/${locale}/blog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
      ...makeAlternatesForSamePath(baseUrl, "/ru/blog"),
    });
  }

  // 10+. Категории/подкатегории × Города → ТОЛЬКО ДЛЯ /cleaning-companies
  const [cities, categories, services] = await Promise.all([fetchCities(), fetchCategories(), fetchServices()]);

  // Категории
  for (const city of cities) {
    for (const cat of categories) {
      const urlsByLocale = {
        ru: prettyUrlCompanies(baseUrl, "ru", catSlug(cat, "ru"), citySlug(city, "ru")),
        ky: prettyUrlCompanies(baseUrl, "ky", catSlug(cat, "ky"), citySlug(city, "ky")),
        en: prettyUrlCompanies(baseUrl, "en", catSlug(cat, "en"), citySlug(city, "en")),
      } as const;

      out.push({
        url: urlsByLocale.ru,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        ...makeAlternatesForSubject(urlsByLocale as Record<Locale, string>),
      });
    }
  }

  // Подкатегории
  for (const city of cities) {
    for (const parent of categories) {
      for (const ch of parent.children || []) {
        const urlsByLocale = {
          ru: prettyUrlCompanies(baseUrl, "ru", childSlug(ch, "ru"), citySlug(city, "ru")),
          ky: prettyUrlCompanies(baseUrl, "ky", childSlug(ch, "ky"), citySlug(city, "ky")),
          en: prettyUrlCompanies(baseUrl, "en", childSlug(ch, "en"), citySlug(city, "en")),
        } as const;

        out.push({
          url: urlsByLocale.ru,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.7,
          ...makeAlternatesForSubject(urlsByLocale as Record<Locale, string>),
        });
      }
    }
  }

  // УСЛУГИ × Города → ТЕПЕРЬ ТОЛЬКО ДЛЯ /all-cleaning-services
  for (const city of cities) {
    for (const svc of services) {
      const urlsByLocale = {
        ru: prettyUrlServices(baseUrl, "ru", serviceSlug(svc, "ru"), citySlug(city, "ru")),
        ky: prettyUrlServices(baseUrl, "ky", serviceSlug(svc, "ky"), citySlug(city, "ky")),
        en: prettyUrlServices(baseUrl, "en", serviceSlug(svc, "en"), citySlug(city, "en")),
      } as const;

      out.push({
        url: urlsByLocale.ru,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        ...makeAlternatesForSubject(urlsByLocale as Record<Locale, string>),
      });
    }
  }

  // Субдомены компаний (ru/ky/en) + hreflang
  try {
    const slugs = await fetchAllCompanySlugs();
    for (const slug of slugs) {
      const BASE = `https://${slug}.clean.kg`;
      const urlsByLocale: Record<Locale, string> = {
        ru: `${BASE}/ru`,
        ky: `${BASE}/ky`,
        en: `${BASE}/en`,
      };
      for (const l of LOCALES) {
        out.push({
          url: urlsByLocale[l],
          lastModified: now,
          changeFrequency: "daily",
          priority: 0.7,
          ...makeAlternatesForSubject(urlsByLocale),
        });
      }
    }
  } catch { }

  try {
    const blogItems = await fetchAllBlogSlugs();
    for (const { slug, lastmod } of blogItems) {
      const urlsByLocale: Record<Locale, string> = {
        ru: `${baseUrl}/ru/blog/${slug}`,
        ky: `${baseUrl}/ky/blog/${slug}`,
        en: `${baseUrl}/en/blog/${slug}`,
      };

      const last = lastmod ? new Date(lastmod) : now;
      const lastModified = isNaN(last.getTime()) ? now : last;

      out.push({
        url: urlsByLocale.ru,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.7,
        ...makeAlternatesForSubject(urlsByLocale),
      });
    }
  } catch { }

  return out;
}