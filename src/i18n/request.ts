// src/shared/request.ts
import { getRequestConfig } from 'next-intl/server';
import { getCachedMessages } from './i18nCache';
import { Locale, routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const resolvedLocale = await requestLocale;
  const locale: Locale =
    routing.locales.includes(resolvedLocale as Locale) ? (resolvedLocale as Locale) : routing.defaultLocale;

  const messages = await getCachedMessages(locale);

  return {
    locale,
    messages,
  };
});
