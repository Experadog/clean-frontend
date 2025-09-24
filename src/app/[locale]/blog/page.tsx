import Footer from "@/components/Footer/Footer";
import type { Metadata } from "next";
import BlogIndexClient from "./components/BlogIndexClient";
import { BlogListResponse, BlogPost, Locale } from "./types";

export const dynamic = "force-dynamic";

const API =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://api.v1.clean.kg/api/v1";

async function fetchPosts(page: number, pageSize: number): Promise<{
  results: BlogPost[];
  count: number;
}> {
  const offset = (page - 1) * pageSize;
  const url = `${API}/blogs/?limit=${pageSize}&offset=${offset}`;
  const res = await fetch(url, {
    next: { revalidate: 60 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return { results: [], count: 0 };
  const json = (await res.json()) as BlogListResponse;
  return {
    results: Array.isArray(json.results) ? json.results : [],
    count: typeof json.count === "number" ? json.count : 0,
  };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;

  const pageRaw = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = Number(pageRaw || 1);

  const BASE = "https://clean.kg";
  const HREF = `${BASE}/${locale}/blog${page > 1 ? `?page=${page}` : ""}`;

  const TITLE =
    locale === "ru"
      ? "Блог - полезные статьи про уборку"
      : locale === "ky"
        ? "Блог - тазалоо жөнүндө пайдалуу макалалар"
        : "Blog - useful articles about cleaning";

  const DESCRIPTION =
    locale === "ru"
      ? "Вы можете прочитать все статьи про клининг | Clean.kg"
      : locale === "ky"
        ? "Сиз тазалоо жөнүндө бардык макалаларды окуй аласыз | Clean.kg"
        : "You can read all articles about cleaning | Clean.kg";

  const OG_IMAGE = `${BASE}/og/openGraph.png`;

  return {
    metadataBase: new URL(BASE),
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
      canonical: HREF,
      languages: {
        ru: `${BASE}/ru/blog${page > 1 ? `?page=${page}` : ""}`,
        ky: `${BASE}/ky/blog${page > 1 ? `?page=${page}` : ""}`,
        en: `${BASE}/en/blog${page > 1 ? `?page=${page}` : ""}`,
        "x-default": `${BASE}/ru/blog`,
      },
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: HREF,
      type: "website",
      locale: locale === "ru" ? "ru_RU" : locale === "ky" ? "ky_KG" : "en_US",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: TITLE,
        },
      ],
    },
    twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  };
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;

  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);
  const pageSize = 9;

  const { results, count } = await fetchPosts(page, pageSize);

  return (
    <>
      <BlogIndexClient
        locale={locale}
        posts={results}
        total={count}
        page={page}
        pageSize={pageSize}
      />
      <Footer />
    </>
  );
}