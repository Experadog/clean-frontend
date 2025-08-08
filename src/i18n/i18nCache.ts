// src/shared/i18nCache.ts
import { api } from '@/app/axios';
import { AxiosRequestConfig } from 'axios';

export type Locale = 'ky' | 'ru' | 'en'; // Обнови, если используешь другие

interface KeyValues {
  [key: string]: string;
}

interface TranslationItem {
  id: number;
  name: string;
  key_values: KeyValues;
}

interface CachedMessages {
  timestamp: number;
  messages: Record<string, string>;
}

// In-memory кеш
const translationCache: Record<string, CachedMessages> = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 минут

async function fetchTranslations(locale: Locale): Promise<Record<string, string>> {
  const response = await api.get(`/directories/translate/`, {
    params: { locale, limit: 1000 },
  } as AxiosRequestConfig);

  return response.data.results.reduce(
    (acc: Record<string, string>, item: TranslationItem) => {
      const key = `name_${locale}` as keyof KeyValues;
      acc[item.name] = item.key_values[key];
      return acc;
    },
    {}
  );
}

export async function getCachedMessages(locale: Locale): Promise<Record<string, string>> {
  const cached = translationCache[locale];
  const now = Date.now();

  // Возвращаем сразу кеш, даже если устарел
  if (cached && now - cached.timestamp < CACHE_TTL * 10) {
    // Обновляем в фоне
    if (now - cached.timestamp > CACHE_TTL) {
      fetchTranslations(locale)
        .then((messages) => {
          translationCache[locale] = {
            timestamp: Date.now(),
            messages,
          };
        })
        .catch((err) => {
          console.error(`[i18n] Background update failed for '${locale}':`, err);
        });
    }

    return cached.messages;
  }

  // Если совсем нет — только тогда блокируем
  try {
    const messages = await fetchTranslations(locale);
    translationCache[locale] = {
      timestamp: now,
      messages,
    };
    return messages;
  } catch (err) {
    console.error(`[i18n] Failed to fetch translations for locale '${locale}':`, err);
    return cached?.messages ?? {};
  }
}


// 🔁 Автоматическое обновление кеша каждые 5 минут
const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000;
const AUTO_REFRESH_LOCALES: Locale[] = ['ky', 'ru', 'en']; // Добавь другие локали при необходимости

setInterval(() => {
  console.log('[i18n] Auto-refreshing translations cache...');
  for (const locale of AUTO_REFRESH_LOCALES) {
    fetchTranslations(locale)
      .then((messages) => {
        translationCache[locale] = {
          timestamp: Date.now(),
          messages,
        };
      })
      .catch((err) => {
        console.error(`[i18n] Auto-refresh failed for '${locale}':`, err);
      });
  }
}, AUTO_REFRESH_INTERVAL);

export async function preloadAllLocales() {
  for (const locale of AUTO_REFRESH_LOCALES) {
    try {
      const messages = await fetchTranslations(locale);
      translationCache[locale] = {
        timestamp: Date.now(),
        messages,
      };
      console.log(`[i18n] Preloaded '${locale}'`);
    } catch (err) {
      console.error(`[i18n] Preload failed for '${locale}':`, err);
    }
  }
}