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
  results: TranslationItem[];
}

export type NestedMessages = {
  [key: string]: string | NestedMessages;
};

//
// =========================
// 1) Загружаем все переводы
// =========================
//

async function fetchTranslations(): Promise<Record<string, KeyValues>> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/directories/translate/?limit=1000`,
    { cache: 'no-store' }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch translations: ${res.status} ${res.statusText}`);
  }

  const data: ApiResponse = await res.json();

  return data.results.reduce<Record<string, KeyValues>>((acc, item) => {
    acc[item.name] = item.key_values;
    return acc;
  }, {});
}

//
// =========================
// 2) Вспомогательные функции
// =========================
//

// Вложенные ключи: "a.b.c" → { a: { b: { c: value } } }
function setNestedValue(obj: NestedMessages, path: string, value: string | null): void {
  const keys = path.split('.');
  let current: NestedMessages = obj;

  keys.forEach((key, index) => {
    const isLast = index === keys.length - 1;

    if (isLast) {
      current[key] = value ?? path; // ⚡ заменили null на fallback string
    } else {
      if (typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key] as NestedMessages;
    }
  });
}

// Преобразование структуры API → вложенная структура переводов
function transformMessages(
  flat: Record<string, KeyValues>,
  locale: Locale
): NestedMessages {
  const localeKey = `name_${locale}` as const;
  const nested: NestedMessages = {};

  for (const [key, values] of Object.entries(flat)) {
    const translated = values[localeKey] ?? key;
    setNestedValue(nested, key, translated);
  }

  return nested;
}

// Глубокий merge двух объектов NestedMessages
function deepMerge(target: NestedMessages, source: NestedMessages): NestedMessages {
  for (const key of Object.keys(source)) {
    const sourceVal = source[key];
    const targetVal = target[key];

    if (
      typeof sourceVal === 'object' &&
      sourceVal !== null &&
      !Array.isArray(sourceVal)
    ) {
      if (typeof targetVal !== 'object' || targetVal === null) {
        target[key] = {};
      }
      deepMerge(target[key] as NestedMessages, sourceVal);
    } else {
      if (sourceVal !== null) {
        target[key] = sourceVal;
      }
    }
  }
  return target;
}

//
// =========================
// 3) Основной конфиг next-intl
// =========================
//

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;

  const locale: Locale = routing.locales.includes(requested as Locale)
    ? (requested as Locale)
    : routing.defaultLocale;

  // загружаем все переводы
  const raw = await fetchTranslations();

  // fallback = defaultLocale
  const baseMessages = transformMessages(raw, routing.defaultLocale);

  // текущая локаль пользователя
  const userMessages = transformMessages(raw, locale);

  // объединяем fallback + локаль
  const messages = deepMerge(structuredClone(baseMessages), userMessages);

  return {
    locale,
    messages,

    onError(error) {
      if (error.code === 'MISSING_MESSAGE') return;
      console.error(error);
    },

    getMessageFallback({ key, namespace }) {
      return namespace ? `${namespace}.${key}` : key;
    }
  };
});
