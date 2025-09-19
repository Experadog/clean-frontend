import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware({
  ...routing,
  defaultLocale: 'ky',
  localeDetection: false
});

const ALLOWED_AFTER_LOCALE = new Set<string>([
  'cleaning-companies',
  'all-cleaning-services',
  'account',
  'favorites',
  'auth',
  'api',
]);

const SLUG_RE = /^[a-z0-9-]+$/;

const hasIndexKillingQuery = (url: URL) => {
  const allowed = new Set(['page', 'pretty']);
  for (const [k] of url.searchParams) {
    if (!allowed.has(k)) return true;
  }
  return false;
};

export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  if (url.pathname.includes('.')) return NextResponse.next();

  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^.]+)\.(localhost|clean\.kg)(:\d+)?$/);

  const pathname = url.pathname;
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];   // локаль
  const second = segments[1];  // страница / слаг

  const LOCALES = routing.locales as readonly string[];

  if (segments.length >= 1 && !LOCALES.includes(first)) {
    const withDefault = new URL(req.url);
    withDefault.pathname = `/${routing.defaultLocale}${url.pathname}`;
    return NextResponse.redirect(withDefault, 308);
  }

  if (LOCALES.includes(first) && typeof second === 'string') {
    const looksLikeAllowed = ALLOWED_AFTER_LOCALE.has(second) || SLUG_RE.test(second);
    if (!looksLikeAllowed) {
      const target = new URL(`/${first}`, req.url);
      target.search = url.search;
      return NextResponse.redirect(target, 308);
    }
  }

  if (LOCALES.includes(first) && second === 'cleaning-companies') {
    const rest = segments.slice(2);
    if (rest.length > 0) {
      const prettySeg = decodeURIComponent(rest.join('/')).replace(/\/+$/, '');
      const rewriteUrl = url.clone();
      rewriteUrl.pathname = `/${first}/cleaning-companies`;
      const page = url.searchParams.get('page');
      rewriteUrl.searchParams.set('pretty', prettySeg);
      if (page) rewriteUrl.searchParams.set('page', page);
      const res = NextResponse.rewrite(rewriteUrl);
      if (hasIndexKillingQuery(rewriteUrl)) {
        res.headers.set('x-robots-tag', 'noindex, follow');
      }
      return res;
    }
  }

  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    const companySlug = subdomainMatch[1];
    const locale = (first as (typeof routing.locales)[number]) || routing.defaultLocale;

    const isGlobalListing =
      segments[1] === 'all-cleaning-services' ||
      segments[1] === 'cleaning-companies';

    if (!isGlobalListing) {
      const expectedPrefix = `/${locale}/${companySlug}`;
      const strippedPath = pathname.replace(new RegExp(`^/${locale}`), '');
      if (!pathname.startsWith(expectedPrefix)) {
        url.pathname = `${expectedPrefix}${strippedPath || '/'}`;
        return NextResponse.rewrite(url);
      }
    }
  }

  const res = intlMiddleware(req);

  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    res.headers.set('x-robots-tag', 'noindex, follow');
  }

  if (LOCALES.includes(first) && typeof second === 'string') {
    const isListing = second === 'all-cleaning-services' || second === 'cleaning-companies';
    if (isListing && hasIndexKillingQuery(url)) {
      res.headers.set('x-robots-tag', 'noindex, follow');
    }
  }

  return res;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|assets|images|\\.well-known).*)',
  ],
};