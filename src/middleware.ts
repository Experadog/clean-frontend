import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware({
  ...routing,
  defaultLocale: 'ky',
  localeDetection: false
});

// роуты, которые могут идти сразу после локали
const ALLOWED_AFTER_LOCALE = new Set<string>([
  'cleaning-companies',
  'all-cleaning-services',
  'account',
  'favorites',
  'auth',
  'api',
]);

// валидный слаг компании
const SLUG_RE = /^[a-z0-9-]+$/;

export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // пропускаем статические файлы
  if (url.pathname.includes('.')) return NextResponse.next();

  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|clean\.kg)(:\d+)?$/);

  const pathname = url.pathname;
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];   // локаль
  const second = segments[1];  // страница / слаг

  const LOCALES = routing.locales as readonly string[];

  // 1) если первый сегмент НЕ локаль — уводим на корень (ты так и хотел)
  if (segments.length >= 1 && !LOCALES.includes(first)) {
    const target = new URL('/', req.url);
    target.search = url.search;
    return NextResponse.redirect(target, 308);
  }

  // 2) проверка «что после локали»: только разрешённые роуты или слаги
  if (LOCALES.includes(first) && typeof second === 'string') {
    const looksLikeAllowed = ALLOWED_AFTER_LOCALE.has(second) || SLUG_RE.test(second);
    if (!looksLikeAllowed) {
      const target = new URL(`/${first}`, req.url);
      target.search = url.search;
      return NextResponse.redirect(target, 308);
    }
  }

  // 3) поддоменная компания: переписываем путь на /{locale}/{slug}/... (как было)
  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    const companySlug = subdomainMatch[1];
    const locale = (first as (typeof routing.locales)[number]) || 'ky';
    const expectedPrefix = `/${locale}/${companySlug}`;
    const strippedPath = pathname.replace(new RegExp(`^/${locale}`), '');
    if (!pathname.startsWith(expectedPrefix)) {
      url.pathname = `${expectedPrefix}${strippedPath || '/'}`;
      return NextResponse.rewrite(url);
    }
  }

  // ---- ВАЖНО: теперь вызываем intl и ДОБАВЛЯЕМ заголовки, если нужно
  const res = intlMiddleware(req);

  // 4) SEO: noindex для поддоменов (чтобы не было дублей компаний)
  if (subdomainMatch && subdomainMatch[1] !== 'www') {
    res.headers.set('x-robots-tag', 'noindex, follow');
  }

  // 5) SEO: noindex для страниц-списков с query (search/filters) — чтобы не плодить дубли
  if (LOCALES.includes(first) && typeof second === 'string') {
    const hasQuery = url.search && url.search.length > 1;
    if (hasQuery && (second === 'all-cleaning-services' || second === 'cleaning-companies')) {
      res.headers.set('x-robots-tag', 'noindex, follow');
    }
  }

  return res;
}

// ⬇️ добавили исключение для .well-known, чтобы не было 307 в логах
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|assets|images|\\.well-known).*)',
  ],
};