"use client";

import { Link } from "@/i18n/routing";
import { formatDateLong } from "@/utls/formatDateLong";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { BlogPost, Locale } from "../types";
import styles from "./style.module.css";

type Props = { locale: Locale; post: BlogPost };

function pick(post: BlogPost, locale: Locale, ru: keyof BlogPost, ky: keyof BlogPost, en: keyof BlogPost) {
  return (
    (locale === "ru" && (post[ru] as string)) ||
    (locale === "ky" && (post[ky] as string)) ||
    (post[en] as string) ||
    (post[ru] as string) ||
    ""
  );
}

function localizeInternalLinks(html: string, locale: 'ru' | 'ky' | 'en') {
  if (!html) return html;

  html = html.replace(
    /href=(["'])(?:\/\/)?(?:www\.)?clean\.kg(\/|["'])/gi,
    (_m, q, tail) => `href=${q}https://clean.kg${tail}`
  );

  html = html.replace(
    /href=(["'])https?:\/\/(?:www\.)?clean\.kg(\/(?!ru\/|ky\/|en\/)[^"']*|\/?)(["'])/gi,
    (_m, q1, path, q2) => `href=${q1}https://clean.kg/${locale}${path.startsWith('/') ? path : `/${path}`}${q2}`
  );

  return html;
}

export default function ArticleClient({ locale, post }: Props) {
  const t = useTranslations();
  const loc = (useLocale().split("-")[0] as Locale) || locale;
  const title = pick(post, loc, "title_ru", "title_ky", "title_en") as string;
  const rawHtml = pick(post, loc, "content_ru", "content_ky", "content_en") as string;
  const html = localizeInternalLinks(rawHtml, loc);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth > 900) return;

    const root = ref.current;
    if (!root) return;

    const WHITESPACE_RE = /[\s\u00A0\u2007\u202F\u200B\uFEFF]/g;

    root.querySelectorAll("p").forEach((p) => {
      const el = p as HTMLElement;

      const hasRichContent =
        el.querySelector(
          "img,video,iframe,svg,canvas,table,ul,ol,blockquote,pre,code"
        ) !== null;

      if (hasRichContent) return;

      const text = (el.textContent || "").replace(WHITESPACE_RE, "");

      const onlyBr =
        el.childNodes.length === 1 &&
        el.firstChild?.nodeName.toLowerCase() === "br";

      const htmlNoBrNoSpace = el.innerHTML
        .replace(/<br\s*\/?>/gi, "")
        .replace(WHITESPACE_RE, "")
        .trim();

      if (text === "" || onlyBr || htmlNoBrNoSpace === "") {
        el.style.display = "none";
      }
    });
  }, [html]);

  return (
    <div className="container mx-auto mb-[64px]">
      {/* Крошки */}
      <nav className="text-sm text-gray-500 my-4">
        <Link href={{ pathname: "/" }} locale={loc} className="hover:underline">
          {t("breadcrumbHome") || "Главная"}
        </Link>
        <span className="mx-2">/</span>
        <Link href={{ pathname: "/blog" }} locale={loc} className="hover:underline">
          {t("blogTitle") || "Блог"}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#605F5F]">{title}</span>
      </nav>

      {/* Заголовок */}
      <div className="max-w-[978px] mx-auto rounded-2xl p-6 border border-[#ECECEC] mt-7">
        <header className="mb-9">
          <h1 className="text-3xl font-semibold mb-7">{title}</h1>
          <div className="text-xs text-gray-500">
            {post.published_date && <time>{formatDateLong(post.published_date ?? "", loc) || "\u00A0"}</time>}
          </div>
        </header>

        {/* Обложка */}
        {post.image && (
          <div className="mb-12 max-w-[978px] h-[532px] rounded-xl">
            <Image
              src={post.image || "/blogGrayBg.png"}
              alt={title}
              width={978}
              height={532}
              className="w-full h-[523px] rounded-xl object-cover"
            />
          </div>
        )}

        {/* Контент */}
        <div ref={ref} className={styles.content}>
          <article
            className={`${styles.content} prose max-w-none prose-a:text-blue-600 prose-a:underline`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>


      {/* JSON-LD (Article) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            datePublished: post.published_date || undefined,
            image: post.image || undefined,
          }),
        }}
      />
    </div>
  );
}
