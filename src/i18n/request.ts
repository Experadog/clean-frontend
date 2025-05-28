import { api } from '@/app/axios';
import { AxiosRequestConfig } from 'axios';
import { getRequestConfig } from 'next-intl/server';
import { Locale, routing } from './routing';

interface KeyValues {
  [key: string]: string;
}

interface TranslationItem {
  id: number;
  name: string;
  key_values: KeyValues;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  console.log('requestLocale',requestLocale)
  console.log('locale', locale)

  if (!locale || !routing.locales.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  try {
    const response = await api.get(`/directories/translate/`, {
      params: {
        locale,
        limit: 1000,
      },

    } as AxiosRequestConfig);

    const messages = response.data.results.reduce((acc: Record<string, string>, item: TranslationItem) => {
      const key = `name_${locale}` as keyof KeyValues;
      acc[item.name] = item.key_values[key];
      return acc;
    }, {});

    return {
      locale,
      messages,
    };

  } catch (error) {
    console.error('Error fetching translations:', error);

    return {
      locale,
      messages: {},
    };
  }
});
