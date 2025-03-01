// import createMiddleware from 'next-intl/middleware';
// import { routing } from './i18n/routing';
// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export function middleware(req: NextRequest) {
//   console.log("Middleware hit:", req.headers.get("host"));

//   const host = req.headers.get("host") || "";
//   const subdomainMatch = host.match(/^([^\.]+)\.(localhost|front\.clean\.kg)(:\d+)?$/);
//   const pathname = req.nextUrl.pathname;

//   // Определяем локаль из URL или используем "ru" по умолчанию
//   const localeMatch = pathname.match(/^\/(ru|en|ky)(\/.*)?$/);
//   const locale = localeMatch ? localeMatch[1] : "ru";
//   const cleanPathname = localeMatch ? localeMatch[2] || "/" : pathname;

//   // Если локаль отсутствует — редиректим на дефолтную "ru"
//   if (!localeMatch) {
//     return NextResponse.redirect(new URL(`/ru${pathname}`, req.url));
//   }

//   // Если у нас есть поддомен (например, wipekg.localhost)
//   if (subdomainMatch) {
//     // eslint-disable-next-line @typescript-eslint/no-unused-vars
//     const subdomain = subdomainMatch[1];

//     // Если путь — главная страница компании (/), оставляем поддомен
//     if (cleanPathname === "/") {
//       return NextResponse.rewrite(new URL(`/${locale}`, req.url));
//     }

//     // Если путь НЕ главная (например, /about, /dashboard) — убираем поддомен
//     const newUrl = new URL(`/${locale}${cleanPathname}`, req.url);
//     newUrl.host = `localhost:3000`; // Заменяем домен на основной
//     return NextResponse.redirect(newUrl);
//   }

//   // Если пользователь переходит на страницу компании — добавляем поддомен
//   if (cleanPathname.startsWith("/company/")) {
//     const companySlug = cleanPathname.split("/")[2]; // Достаем slug компании
//     if (companySlug) {
//       const newUrl = new URL(`/${locale}`, req.url);
//       newUrl.host = `${companySlug}.localhost:3000`; // Меняем поддомен
//       return NextResponse.redirect(newUrl);
//     }
//   }

//   return NextResponse.next();
// }

// export default createMiddleware(routing);

// export const config = {
//   matcher: ['/', '/(ru|en|ky)/:path*', '/company/:slug*']
// };

import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  console.log("Middleware hit:", req.headers.get("host"));
  const host = req.headers.get("host") || "";
  const subdomainMatch = host.match(/^([^\.]+)\.(localhost|front\.clean\.kg)(:\d+)?$/);

  if (subdomainMatch) {
    const username = subdomainMatch[1]; // Извлекаем username из поддомена
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Проверяем, есть ли локаль в пути (например, /ru/dashboard)
    const localeMatch = pathname.match(/^\/(ru|en|ky)(\/.*)?$/);
    const locale = localeMatch ? localeMatch[1] : "ru"; // По умолчанию "ru"

    return NextResponse.rewrite(new URL(`/${locale}/${username}`, req.url));
  }

  return NextResponse.next();
}


export default createMiddleware(routing);

export const config = {
  matcher: ['/', '/(ru|en|ky)/:path*']
};