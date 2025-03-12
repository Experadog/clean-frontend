import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";
// import Cookies from 'js-cookie';

// export function middleware(req: NextRequest) {
//   console.log("Middleware hit:", req.headers.get("host"));

//   // Получаем хост и проверяем на поддомен
//   const host = req.headers.get("host") || "";
//   const subdomainMatch = host.match(/^([^\.]+)\.(localhost|front\.clean\.kg)(:\d+)?$/);

//   const url = new URL(req.url);
//   const pathname = url.pathname;

//   // Попробуем получить локаль из куков, если она установлена
//   const locale = req.cookies.get('NEXT_LOCALE')?.value || 'ru'; // Если кука не существует, используем 'ru'

//   // Убираем локаль из пути (например, /ru/company-list -> /company-list)
//   const cleanPathname = pathname.replace(/^\/(ru|en|ky)/, '') || '/';

//   // Если локаль не совпадает с текущей локалью в пути, делаем редирект
//   if (!pathname.startsWith(`/${locale}`)) {
//     return NextResponse.redirect(new URL(`/${locale}${cleanPathname}`, req.url));
//   }

//   // Если есть поддомен, проверяем путь и редиректим на нужный URL
//   if (subdomainMatch) {
//     const companyName = subdomainMatch[1];
//     if (!pathname.startsWith(`/${locale}/${companyName}`)) {
//       return NextResponse.rewrite(new URL(`/${locale}/${companyName}${cleanPathname}`, req.url));
//     }
//   } else {
//     // Если нет поддомена, просто проверяем локаль в пути
//     if (!pathname.startsWith(`/${locale}`)) {
//       return NextResponse.redirect(new URL(`/${locale}${pathname}`, req.url));
//     }
//   }

//   // Переход на следующую страницу
//   return NextResponse.next();
// }

export default createMiddleware(routing);

export const config = {
  matcher: ['/', '/(ru|en|ky)/:path*']
};
