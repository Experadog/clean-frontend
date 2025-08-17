import { getRequestConfig } from 'next-intl/server';
import { getMessagesCached } from './i18nCache';
import { Locale, routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const resolved = await requestLocale;

  const locale: Locale = routing.locales.includes(resolved as Locale)
    ? (resolved as Locale)
    : routing.defaultLocale;

  const messages = await getMessagesCached(locale);

  return { locale, messages };
});