import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

// const SUPPORTED_LOCALES = ['ru', 'en', 'ky'];

// ✅ Создаём middleware от next-intl
const intlMiddleware = createMiddleware(routing);

// ✅ Экспортируем одну общую middleware
export function middleware(req: NextRequest) {
  // 👉 Сначала даём отработать next-intl middleware
  const response = intlMiddleware(req);

  // 👉 Обрабатываем поддомены
  const host = req.headers.get('host') || '';
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|front\.clean\.kg)(:\d+)?$/);
  const url = req.nextUrl.clone(); // безопасная копия URL
  const pathname = url.pathname;

  const locale = url.pathname.split('/')[1]; // локаль уже есть в пути благодаря next-intl

  if (subdomainMatch) {
    const companySlug = subdomainMatch[1];

    const expectedPrefix = `/${locale}/${companySlug}`;
    if (!pathname.startsWith(expectedPrefix)) {
      // 👉 Если путь не начинается с /locale/companySlug — переписываем
      url.pathname = `${expectedPrefix}${pathname.replace(`/${locale}`, '') || '/'}`;
      return NextResponse.rewrite(url);
    }
  }

  return response;
}

export const config = {
  matcher: ['/', '/(ru|en|ky)/:path*'],
};
