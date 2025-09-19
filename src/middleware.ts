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

  // --- РАННИЙ ВЫХОД ДЛЯ MOBILE/PWA-ИКОНОК И МАНИФЕСТОВ ---
  // (чтобы мобильники не улетали в 404 → redirect('/'))
  const skipPaths = [
    /^\/apple-touch-icon\.png$/i,
    /^\/manifest\.webmanifest$/i,
    /^\/site\.webmanifest$/i,
    /^\/favicon-\d+x\d+\.png$/i,
    /^\/android-chrome-\d+x\d+\.png$/i,
    /^\/mstile-\d+x\d+\.png$/i,
    /^\/browserconfig\.xml$/i,
  ];
  if (skipPaths.some((re) => re.test(url.pathname))) {
    return NextResponse.next();
  }

  // пропускаем любые ассеты с расширением
  if (url.pathname.includes('.')) return NextResponse.next();

  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^.]+)\.(localhost|clean\.kg)(:\d+)?$/);

  const pathname = url.pathname;
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];   // локаль
  const second = segments[1];  // страница / слаг

  const LOCALES = routing.locales as readonly string[];

  if (LOCALES.includes(first) && LOCALES.includes(second)) {
    // /ru/ru/... -> /ru/...
    const rest = segments.slice(2).join("/");
    const u = new URL(req.url);
    u.pathname = `/${first}${rest ? `/${rest}` : ""}`;
    const r = NextResponse.redirect(u, 307);
    r.headers.set("cache-control", "no-store, max-age=0");
    return r;
  }

  if (LOCALES.includes(first) && second === "kg") {
    // /ky/kg/... -> /ky/...
    const rest = segments.slice(2).join("/");
    const u = new URL(req.url);
    u.pathname = `/${first}${rest ? `/${rest}` : ""}`;
    const r = NextResponse.redirect(u, 307);
    r.headers.set("cache-control", "no-store, max-age=0");
    return r;
  }

  // 1) если путь без локали — добавляем defaultLocale (307 + no-store)
  if (segments.length >= 1 && !LOCALES.includes(first)) {
    const withDefault = new URL(req.url);
    withDefault.pathname = `/${routing.defaultLocale}${url.pathname}`;
    withDefault.search = url.search;
    const res = NextResponse.redirect(withDefault, 307);
    res.headers.set('cache-control', 'no-store, max-age=0');
    return res;
  }

  // 2) фильтр второго сегмента (только разрешённые страницы или слаги)
  if (LOCALES.includes(first) && typeof second === 'string') {
    const looksLikeAllowed = ALLOWED_AFTER_LOCALE.has(second) || SLUG_RE.test(second);
    if (!looksLikeAllowed) {
      const target = new URL(`/${first}`, req.url);
      target.search = url.search;
      const res = NextResponse.redirect(target, 307);
      res.headers.set('cache-control', 'no-store, max-age=0');
      return res;
    }
  }

  // 3) pretty для /<locale>/cleaning-companies/<pretty>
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

  // 4) ДЛЯ all-cleaning-services переписывание НЕ нужно.
  //    Роут app/[locale]/all-cleaning-services/[[...pretty]] сам матчится.

  // 5) перенаправление для поддоменов компаний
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

  // 6) intl middleware
  const res = intlMiddleware(req);

  // 7) noindex для поддоменов компаний
  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    res.headers.set('x-robots-tag', 'noindex, follow');
  }

  // 8) noindex для листингов с «убивающими индекс» query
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
    // Добавили исключения для мобильных иконок/манифестов в negative-lookahead
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|assets|images|\\.well-known|apple-touch-icon.png|manifest.webmanifest|site.webmanifest|favicon-\\d+x\\d+\\.png|android-chrome-\\d+x\\d+\\.png|mstile-\\d+x\\d+\\.png|browserconfig.xml).*)',
  ],
};