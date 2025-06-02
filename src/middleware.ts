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
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|front\.clean\.kg)(:\d+)?$/);

  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const locale = pathname.split('/')[1];

  if (subdomainMatch) {
    const companySlug = subdomainMatch[1];
    const expectedPrefix = `/${locale}/${companySlug}`;
    const strippedPath = pathname.replace(new RegExp(`^/${locale}`), '');

    if (!pathname.startsWith(expectedPrefix)) {
      url.pathname = `${expectedPrefix}${strippedPath || '/'}`;
      // 👇 создаем новый запрос с обновленным URL
      const rewrittenReq = new NextRequest(url, req);
      return intlMiddleware(rewrittenReq);
    }
  }

  // 👇 вызываем intlMiddleware в конце, после всех проверок
  return intlMiddleware(req);
}

export const config = {
  matcher: [
    '/',
    '/(ky|en|ru)/:path*',
    '/:companySlug/(ky|en|ru)/:path*',
  ],
};
