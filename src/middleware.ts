import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware({
  ...routing,
  defaultLocale: 'ky',
  localeDetection: false,
});

export function middleware(req: NextRequest) {
  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|clean\.kg)(:\d+)?$/);

  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const locale = pathname.split('/')[1] || 'ky';

  // ❌ Исключаем 'www' поддомен, не обрабатываем его как companySlug
  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    const companySlug = subdomainMatch[1];
    const expectedPrefix = `/${locale}/${companySlug}`;
    const strippedPath = pathname.replace(new RegExp(`^/${locale}`), '');

    if (!pathname.startsWith(expectedPrefix)) {
      url.pathname = `${expectedPrefix}${strippedPath || '/'}`;
      const rewrittenReq = new NextRequest(url, req);
      return intlMiddleware(rewrittenReq);
    }
  }

  // ✅ В остальных случаях просто запускаем intlMiddleware
  return intlMiddleware(req);
}

export const config = {
  matcher: [
    '/',
    '/(ky|en|ru)/:path*',
    '/:companySlug/(ky|en|ru)/:path*',
  ],
};
