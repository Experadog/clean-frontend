import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware({
  ...routing,
  defaultLocale: 'ky',
  localeDetection: false
});

export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  if (url.pathname.includes('.')) {
    return NextResponse.next();
  }

  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|clean\.kg)(:\d+)?$/);

  const pathname = url.pathname;
  const locale = (pathname.split('/')[1] as (typeof routing.locales)[number]) || 'ky';

  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    const companySlug = subdomainMatch[1];
    const expectedPrefix = `/${locale}/${companySlug}`;
    const strippedPath = pathname.replace(new RegExp(`^/${locale}`), '');

    if (!pathname.startsWith(expectedPrefix)) {
      url.pathname = `${expectedPrefix}${strippedPath || '/'}`;
      return NextResponse.rewrite(url);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/', '/(ky|en|ru)/:path*', '/:companySlug/(ky|en|ru)/:path*']
};