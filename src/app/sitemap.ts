import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const revalidate = 3600;

const API_RAW = process.env.NEXT_PUBLIC_API_URL || 'https://api.v1.clean.kg/api/v1';
const API_URL = API_RAW.replace(/\/+$/, '');

const LOCALES = ['ru', 'ky', 'en'] as const;
const X_DEFAULT: (typeof LOCALES)[number] = 'ky';

const STATIC_PATHS = [
  '',
  'cleaning-companies',
  'all-cleaning-services',
  'privacy-policy',
  'customer-offer',
  'contractor-offer',
  'personal-data-consent',
] as const;

const SLUG_RE = /^[a-z0-9-]+$/;

async function getBaseUrl(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? '';
  const proto =
    h.get('x-forwarded-proto') ??
    (host && !host.includes('localhost') ? 'https' : 'http');

  const safeHost = host || 'clean.kg';

  return `${proto}://${safeHost}`.replace(/\/+$/, '');
}

async function fetchAllCompanySlugs(limit = 20000): Promise<string[]> {
  const seen = new Set<string>();
  const pageSize = 200;
  let offset = 0;

  try {
    for (let i = 0; i < Math.ceil(limit / pageSize) + 5; i++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);

      const res = await fetch(
        `${API_URL}/companies/?limit=${pageSize}&offset=${offset}`,
        {
          headers: { accept: 'application/json' },
          next: { revalidate: 3600 },
          signal: ctrl.signal,
        }
      ).catch(() => undefined);

      clearTimeout(timer);
      if (!res || !res.ok) break;

      const data = (await res.json()) as {
        results?: Array<{ slug?: string }>;
        next?: string | null;
      };

      const items = Array.isArray(data?.results) ? data.results : [];
      for (const it of items) {
        const s = String(it?.slug || '').trim().toLowerCase();
        if (s && SLUG_RE.test(s)) seen.add(s);
      }

      if (!data?.next) break;
      offset += pageSize;
      if (seen.size >= limit) break;
    }
  } catch {
  }

  return Array.from(seen);
}

function makeAlternatesFromRu(baseUrl: string, ruPath: string) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    languages[l] = `${baseUrl}${ruPath.replace(/^\/ru(?=\/|$)/, `/${l}`)}`;
  }
  languages['x-default'] = `${baseUrl}${ruPath.replace(/^\/ru(?=\/|$)/, `/${X_DEFAULT}`)}`;
  return { alternates: { languages } as { languages: Record<string, string> } };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getBaseUrl();
  const now = new Date();

  const out: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const p of STATIC_PATHS) {
      const path = p ? `/${locale}/${p}` : `/${locale}`;
      const url = `${baseUrl}${path}`;
      const ruPath = p ? `/ru/${p}` : `/ru`;

      out.push({
        url,
        lastModified: now,
        changeFrequency: p === 'cleaning-companies' ? 'daily' : 'weekly',
        priority: p === '' ? 0.9 : p === 'cleaning-companies' ? 0.8 : 0.6,
        ...makeAlternatesFromRu(baseUrl, ruPath),
      });
    }
  }

  try {
    const slugs = await fetchAllCompanySlugs();

    for (const slug of slugs) {
      for (const locale of LOCALES) {
        const path = `/${locale}/cleaning-companies/${encodeURIComponent(slug)}`;
        const url = `${baseUrl}${path}`;
        const ruBase = `/ru/cleaning-companies/${encodeURIComponent(slug)}`;

        out.push({
          url,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.7,
          ...makeAlternatesFromRu(baseUrl, ruBase),
        });
      }
    }
  } catch {
  }

  return out;
}