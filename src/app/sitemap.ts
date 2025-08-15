import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.v1.clean.kg/api/v1';

const LOCALES = ['ru', 'ky', 'en'] as const;

// Страницы, которые индексируем (кроме /account и /reservation)
const STATIC_PATHS = [
  '', // корень локали
  'cleaning-companies',
  'all-cleaning-services',
  'privacy-policy',
  'customer-offer',
  'contractor-offer',
  'personal-data-consent',
];

/** Hreflang-альтернативы для всех локалей */
function withAlternates(url: string): { alternates: { languages: Record<string, string> } } {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    languages[l] = url
      .replace('/ru/', `/${l}/`)
      .replace('/ky/', `/${l}/`)
      .replace('/en/', `/${l}/`);
  }
  return { alternates: { languages } };
}

/** Постранично тянем все слаги компаний */
async function fetchAllCompaniesSlugs(limit = 2000): Promise<string[]> {
  const slugs: string[] = [];
  const pageSize = 200;
  let offset = 0;
  while (true) {
    const res = await fetch(`${API_URL}/companies/?limit=${pageSize}&offset=${offset}`, { next: { revalidate: 3600 } });
    if (!res.ok) break;
    const data = await res.json() as { results?: Array<{ slug?: string }>; next?: string | null };
    const items = Array.isArray(data?.results) ? data.results : [];
    for (const it of items) {
      if (it?.slug) slugs.push(String(it.slug));
    }
    if (!data?.next) break;
    offset += pageSize;
    if (slugs.length >= limit) break;
  }
  return Array.from(new Set(slugs));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const out: MetadataRoute.Sitemap = [];

  // STATIC pages per locale
  for (const locale of LOCALES) {
    for (const p of STATIC_PATHS) {
      const path = p ? `/${locale}/${p}` : `/${locale}`;
      const url = `${BASE_URL}${path}`;
      out.push({
        url,
        lastModified: now,
        changeFrequency: p === 'cleaning-companies' ? 'daily' : 'weekly',
        priority: p === '' ? 0.9 : p === 'cleaning-companies' ? 0.8 : 0.6,
        ...withAlternates(url),
      });
    }
  }

  // DYNAMIC company pages
  try {
    const slugs = await fetchAllCompaniesSlugs();
    for (const slug of slugs) {
      for (const locale of LOCALES) {
        const baseRu = `${BASE_URL}/ru/${slug}`;
        const url = `${BASE_URL}/${locale}/${slug}`;
        out.push({
          url,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.7,
          ...withAlternates(baseRu),
        });
        out.push({
          url: `${url}/feedback`,
          lastModified: now,
          changeFrequency: 'weekly',
          priority: 0.5,
          ...withAlternates(`${baseRu}/feedback`),
        });
      }
    }
  } catch {
    // пропускаем динамику, если API недоступно
  }

  return out;
}
