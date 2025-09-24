import Footer from "@/components/Footer/Footer";
import TopCompaniesServer from "@/components/TopCompanies/TopCompaniesServer";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleClient from "../components/ArticleClient";
import { BlogPost, Locale } from "../types";

export const dynamic = "force-dynamic";

const API =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "https://api.v1.clean.kg/api/v1";

async function fetchPost(slug: string): Promise<BlogPost | null> {
  const res = await fetch(`${API}/blogs/${slug}/`, {
    next: { revalidate: 60 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return null;
  return (await res.json()) as BlogPost;
}

/** SEO-заготовка для поста (минимум: title/description/og) */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await fetchPost(slug);
  const BASE = "https://clean.kg";

  const title =
    (locale === "ru" ? post?.title_ru : locale === "ky" ? post?.title_ky : post?.title_en) ||
    post?.title_ru ||
    post?.title_en ||
    post?.title_ky ||
    "Article";

  // описания у модели нет, берем первые 160 из контента
  const raw =
    (locale === "ru" ? post?.content_ru : locale === "ky" ? post?.content_ky : post?.content_en) ||
    post?.content_ru ||
    "";
  const description = raw ? raw.replace(/<[^>]+>/g, "").slice(0, 160) : "";

  return {
    metadataBase: new URL(BASE),
    title,
    description,
    alternates: { canonical: `${BASE}/${locale}/blog/${slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `${BASE}/${locale}/blog/${slug}`,
      images: post?.image ? [{ url: post.image }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return notFound();

  return (
    <>
      <div className="mb-[100px] tablet:mb-[60px]">
        <ArticleClient locale={locale} post={post} />
        <TopCompaniesServer />
      </div>
      <Footer />
    </>
  )
}