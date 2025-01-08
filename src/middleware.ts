// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';
// import { api } from './app/axios';

// export type CompanyType = {
//   id: number;
//   equipment: string[];
//   services: string;
//   is_favorite: string;
//   company_numbers: string;
//   city: {
//     id: number;
//     name: string;
//   };
//   created: string;
//   modified: string;
//   name: string;
//   slug: string;
//   description: string;
//   website: string;
//   phone: string;
//   address: string;
//   email: string;
//   logo: string;
//   background_photo: string;
//   latitude: number;
//   longitude: number;
//   certified_company: boolean;
//   owner: number;
// };

// const BASE_DOMAIN = process.env.NEXT_PUBLIC_BASE_DOMAIN?.replace(/^https?:\/\//, '') || 'front.clean.kg';
// let companies: string[] = [];

// async function fetchCompanies() {
//   try {
//     const response = await api.get<{ results: CompanyType[] }>("/companies/");
//     companies = response.data.results.map((company) => company.slug);
//     console.log('Fetched companies:', companies);
//   } catch (error) {
//     console.error('Error fetching companies:', error);
//   }
// }

// fetchCompanies();
// setInterval(fetchCompanies, 1000 * 60 * 10);

// export async function middleware(req: NextRequest) {
//   const url = req.nextUrl.clone();
//   const host = req.headers.get('host') || '';
//   const subdomain = host.replace(`.${BASE_DOMAIN}`, '');

//   if (host === BASE_DOMAIN || subdomain === '') {
//     return NextResponse.next();
//   }

//   if (companies.length === 0) {
//     console.log('Companies not loaded yet. Allowing request...');
//     await new Promise(resolve => setTimeout(resolve, 2000));
//   }

//   const isValid = companies.includes(subdomain);

//   if (!isValid) {
//     console.log(`Invalid subdomain: ${subdomain}`);
//     return NextResponse.redirect(
//       new URL(`${url.protocol}//${BASE_DOMAIN}/not-found`, req.url)
//     );
//   }

//   return NextResponse.rewrite(
//     new URL(`/${subdomain}${url.pathname}${url.search}${url.hash}`, req.url)
//   );
// }

// export const config = {
//   matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
// };
