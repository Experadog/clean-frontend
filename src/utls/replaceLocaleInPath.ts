const SUPPORTED_LOCALES = ['ky', 'en', 'ru'];
export const DEFAULT_LOCALE = 'ky';

export function replaceLocaleInPath(path: string, newLocale: string): string {
  const parts = path.split('/').filter(Boolean);

  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const isLocalhost = host.includes('localhost');

  const subdomain = isLocalhost
    ? host.match(/^([^.]+)\.localhost$/)?.[1] ?? null
    : host.split('.').length > 2
      ? host.split('.')[0]
      : null;

  if (SUPPORTED_LOCALES.includes(parts[0])) parts.shift();
  if (subdomain && parts[0] === subdomain) parts.shift();

  const newParts = [];

  // ⬅️ Добавляем локаль всегда, даже если это дефолтная
  newParts.push(newLocale);
  newParts.push(...parts);

  return '/' + newParts.join('/');
}
