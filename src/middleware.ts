// import createMiddleware from 'next-intl/middleware';
// import { routing } from './i18n/routing';
// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export function middleware(req: NextRequest) {
//   console.log("Middleware hit:", req.headers.get("host"));
//   const host = req.headers.get("host") || "";
//   const subdomainMatch = host.match(/^([^\.]+)\.(localhost|mysite\.com)(:\d+)?$/);

//   if (subdomainMatch) {
//     const username = subdomainMatch[1]; // Извлекаем username из поддомена
//     const url = new URL(req.url);
//     const pathname = url.pathname;

//     // Проверяем, есть ли локаль в пути (например, /ru/dashboard)
//     const localeMatch = pathname.match(/^\/(ru|en|ky)(\/.*)?$/);
//     const locale = localeMatch ? localeMatch[1] : "en"; // По умолчанию "en"

//     return NextResponse.rewrite(new URL(`/${locale}/${username}`, req.url));
//   }

//   return NextResponse.next();
// }


// export default createMiddleware(routing);

// export const config = {
//   matcher: ['/', '/(ru|en|ky)/:path*']
// };