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

// =========================
// 1) Загружаем все переводы с пагинацией
// =========================
export async function fetchTranslations(): Promise<Record<string, KeyValues>> {
  const allTranslations: TranslationItem[] = [];
  let url = `${process.env.NEXT_PUBLIC_API_URL}/directories/translate/?limit=1000`;

  while (url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to fetch translations: ${res.status} ${res.statusText}`);
    const data: ApiResponse = await res.json();
    allTranslations.push(...data.results);
    url = data.next;
  }

  return allTranslations.reduce<Record<string, KeyValues>>((acc, item) => {
    acc[item.name] = item.key_values;
    return acc;
  }, {});
}

// =========================
// 2) Преобразуем структуру API → messages для next-intl
// =========================
export function transformMessages(flat: Record<string, KeyValues>, locale: Locale): Record<string, string> {
  const localeKey = `name_${locale}` as keyof KeyValues;
  const messages: Record<string, string> = {};

  for (const [key, values] of Object.entries(flat)) {
    messages[key] = values[localeKey] ?? key; // fallback = сам ключ
  }

  return messages;
}

// =========================
// 3) Конфиг next-intl
// =========================
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;

  const locale: Locale = routing.locales.includes(requested as Locale)
    ? (requested as Locale)
    : routing.defaultLocale;

  // загружаем все переводы
  const raw = await fetchTranslations();

  // fallback = defaultLocale
  const baseMessages = transformMessages(raw, routing.defaultLocale);

  // сообщения текущей локали
  const userMessages = transformMessages(raw, locale);

  // объединяем fallback + локаль
  const messages = { ...baseMessages, ...userMessages };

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
