import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const BASE_DOMAIN = process.env.NEXT_PUBLIC_BASE_DOMAIN

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const host = req.headers.get('host') || '';
  const subdomain = host?.split('.')[0];

  if (subdomain === 'www' || subdomain === BASE_DOMAIN || url.pathname.endsWith('/not-found')) {
    return NextResponse.next();
  }

  const isValid = isValidSlug(subdomain)

  if (!isValid) {
    return NextResponse.redirect(
      new URL(`${url.protocol}//${BASE_DOMAIN}/not-found`, req.url)
    )
  }

  console.log('values', {
    url,
    host,
    subdomain
  })

  return NextResponse.rewrite(
    new URL(`/${subdomain}${url.pathname}${url.search}${url.hash}`, req.url)
  )

}

function isValidSlug(slug: string | undefined): boolean {
  if (!slug) return false
  const companies = ['wipekg', 'pchelakgcompany', 'klinoracompany']
  return companies.includes(slug)
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}