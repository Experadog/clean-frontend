import { unstable_cache } from 'next/cache';

export type Locale = 'ky' | 'ru' | 'en';

type KeyValues = Record<string, string>;

interface TranslationItem {
  id: number;
  name: string;
  key_values: KeyValues;
}

interface ApiResponse {
  results: TranslationItem[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://api.v1.clean.kg/api/v1';
const REVALIDATE_SECONDS = 300;

async function fetchTranslationsRaw(locale: Locale): Promise<Record<string, string>> {
  const url = `${API_BASE}/directories/translate/?locale=${locale}&limit=1000`;

  const res = await fetch(url, {
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch translations: ${res.status}`);
  }

  const data = (await res.json()) as ApiResponse;

  const map: Record<string, string> = {};
  const valueKey = `name_${locale}` as const;

  for (const item of data.results) {
    const s = item.key_values[valueKey];
    if (typeof s === 'string') {
      map[item.name] = s;
    }
  }
  return map;
}

export const getMessagesCached = unstable_cache(
  async (locale: Locale) => fetchTranslationsRaw(locale),
  ['i18n-messages'],
  {
    tags: ['i18n'],
    revalidate: REVALIDATE_SECONDS
  }
);