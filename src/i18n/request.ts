import { getRequestConfig } from 'next-intl/server';
import { routing, Locale } from './routing';

export interface KeyValues {
  [key: string]: string;
}

export interface TranslationItem {
  id: number;
  name: string;
  key_values: KeyValues;
}

export interface ApiResponse {
  count: number;
  next: string;
  previous: string;
  results: TranslationItem[];
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 20_000;
const MAX_PAGES = 20;

let cachedTranslations: Record<string, KeyValues> | null = null;
let cachedAt = 0;
let loadingPromise: Promise<Record<string, KeyValues>> | null = null;

export async function fetchTranslations(): Promise<Record<string, KeyValues>> {
  const now = Date.now();

  if (cachedTranslations && now - cachedAt < CACHE_TTL_MS) {
    return cachedTranslations;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {
    const allTranslations: TranslationItem[] = [];
    const visitedUrls = new Set<string>();

    let url: string | null =
      `${process.env.NEXT_PUBLIC_API_URL}/directories/translate/?limit=1000`;

    let pageCount = 0;

    while (url) {
      // 🔒 лимит страниц
      if (pageCount >= MAX_PAGES) {
        throw new Error('Translations API: pagination limit exceeded');
      }

      if (visitedUrls.has(url)) {
        throw new Error('Translations API: pagination loop detected');
      }

      visitedUrls.add(url);
      pageCount++;

      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        FETCH_TIMEOUT_MS
      );

      let res: Response;

      try {
        res = await fetch(url, { signal: controller.signal });
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          throw new Error('Translations API request timeout');
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }

      if (!res.ok) {
        throw new Error(
          `Failed to fetch translations: ${res.status} ${res.statusText}`
        );
      }

      const data: ApiResponse = await res.json();
      allTranslations.push(...data.results);
      url = data.next;
    }

    const result = allTranslations.reduce<Record<string, KeyValues>>(
      (acc, item) => {
        acc[item.name] = item.key_values;
        return acc;
      },
      {}
    );

    cachedTranslations = result;
    cachedAt = Date.now();
    loadingPromise = null;

    return result;
  })();

  return loadingPromise;
}

export function transformMessages(
  flat: Record<string, KeyValues>,
  locale: Locale
): Record<string, string> {
  const localeKey = `name_${locale}` as keyof KeyValues;
  const messages: Record<string, string> = {};

  for (const [key, values] of Object.entries(flat)) {
    messages[key] = values[localeKey] ?? key;
  }

  return messages;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;

  const locale: Locale = routing.locales.includes(requested as Locale)
    ? (requested as Locale)
    : routing.defaultLocale;

  const raw = await fetchTranslations();

  const baseMessages = transformMessages(raw, routing.defaultLocale);
  const userMessages = transformMessages(raw, locale);

  const messages: Record<string, string> = {
    ...baseMessages,
    ...userMessages,
  };

  return {
    locale,
    messages,

    onError(error) {
      if (error.code === 'MISSING_MESSAGE') return;
      console.error(error);
    },

    getMessageFallback({ key }) {
      return key;
    },
  };
});
