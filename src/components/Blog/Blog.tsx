"use client";

import { api } from "@/app/axios";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import Icon from "../UI/icon/icon";

export type BlogApiItem = {
  id: number;
  title_ky: string;
  title_ru: string;
  title_en: string;
  slug: string;
  image: string;
  content_ky: string;
  content_ru: string;
  content_en: string;
  published_date: string;
};

type BlogsResp = { results: BlogApiItem[] };

type Locale = "ru" | "ky" | "en";
const toLocale = (v?: string): Locale =>
  v === "ru" || v === "en" || v === "ky" ? v : "ky";

function pickTitle(post: BlogApiItem, locale: Locale): string {
  return locale === "ru"
    ? post.title_ru || post.title_ky || post.title_en
    : locale === "ky"
      ? post.title_ky || post.title_ru || post.title_en
      : post.title_en || post.title_ru || post.title_ky;
}

function sanitizeHtmlToText(html: string, maxLen = 220): string {
  if (!html) return "";

  // убираем <script>/<style> с содержимым
  let s = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");

  // заменяем <br> и блоки на пробелы, чтобы слова не слипались
  s = s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|section|article|header|footer)>/gi, " ");

  // удаляем все теги
  s = s.replace(/<[^>]+>/g, " ");

  // декодируем самые частые HTML-сущности
  const entities: Record<string, string> = {
    "&nbsp;": " ",
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&laquo;": "«",
    "&raquo;": "»",
    "&mdash;": "—",
    "&hellip;": "…",
  };
  s = s.replace(
    /(&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;|&laquo;|&raquo;|&mdash;|&hellip;)/g,
    (m) => entities[m] ?? m
  );

  // убираем мусорные пробелы (включая неразрывные и узкие)
  const WHITESPACE_RE = /[\s\u00A0\u2007\u202F\u200B\uFEFF]+/g;
  s = s.replace(WHITESPACE_RE, " ").trim();

  // аккуратно обрезаем
  if (s.length > maxLen) {
    s = s.slice(0, maxLen - 3).trimEnd() + "...";
  }
  return s;
}

function pickContent(post: BlogApiItem, locale: Locale): string {
  const raw =
    locale === "ru"
      ? post.content_ru || post.content_ky || post.content_en
      : locale === "ky"
        ? post.content_ky || post.content_ru || post.content_en
        : post.content_en || post.content_ru || post.content_ky;
  return sanitizeHtmlToText(raw ?? "", 220);
}

function absUrl(base: string, maybe: string | undefined | null): string {
  if (!maybe) return "/placeholder-1200x630.png";
  if (/^https?:\/\//i.test(maybe)) return maybe;
  return `${base}${maybe.startsWith("/") ? "" : "/"}${maybe}`;
}

export default function Blog() {
  const params = useParams();
  const locale = toLocale(params?.locale as string | undefined);
  const t = useTranslations();
  const BASE = "https://clean.kg";

  const { data: posts = [], isLoading } = useQuery<BlogsResp, Error, BlogApiItem[]>({
    queryKey: ["blogs", locale],
    queryFn: async () => {
      const res = await api.get<BlogsResp>("/blogs/");
      return res.data;
    },
    select: (d) => (Array.isArray(d?.results) ? d.results : []),
    staleTime: 60_000,
  });

  const featured = posts[0];
  const sidePosts = posts.slice(1, 3);

  return (
    <section className="container">
      <div className="py-[72px] tablet:py-[48px] mobile:py-[28px]">
        {/* Заголовок + кнопка */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-[40px] leading-[52px] tablet:text-[32px] tablet:leading-[41px] mobile:text-[28px] mobile:leading-[34px] font-medium text-[#2C2738]">
            {t("blogTitle")}
          </h2>

          <Link
            href={`/${locale}/blog`}
            className="mobile:hidden inline-flex items-center gap-2 border border-[#1D1F1E] rounded-[200px] px-6 py-4 text-lg text-[#1D1F1E] hover:bg-[#F5F5F5] transition-colors"
          >
            <span>{t("seeAll")}</span>
            <Icon icon="/arrow_right.svg" width={24} height={24} className="w-6 h-6" />
          </Link>
        </div>

        {/* Скелетон на загрузке */}
        {/* {isLoading && (
          <div className="grid lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-8 h-[360px] rounded-[20px] bg-gray-200" />
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="h-[177px] rounded-[18px] bg-gray-200" />
              <div className="h-[177px] rounded-[18px] bg-gray-200" />
            </div>
          </div>
        )} */}

        {!isLoading && posts.length > 0 && (
          <div className="flex laptop:flex-col items-start justify-between gap-8">
            {/* Левый — большой пост */}
            {featured && (
              <article className="lg:col-span-8 rounded-2xl max-w-[700px]">
                <Link href={`/${locale}/blog/${featured.slug}`} className="group block">
                  <div className="relative overflow-hidden rounded-[20px] max-w-[700px] max-h-[390px]">
                    <Image
                      src={absUrl(BASE, featured.image)}
                      alt=""
                      width={700}
                      height={390}
                      className="w-full max-h-[390px] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      priority
                      unoptimized
                    />
                  </div>

                  {/* Теги по дизайну были, но из API их нет — пропускаем */}

                  <h3 className="mt-4 text-[32px] leading-[40px] tablet:text-[26px] tablet:leading-[34px] mobile:text-[20px] mobile:leading-[28px] font-semibold text-[#2C2738]">
                    {pickTitle(featured, locale)}
                  </h3>

                  <p className="mt-3 text-base leading-6 text-[#404040]">
                    {pickContent(featured, locale)}
                  </p>
                </Link>
              </article>
            )}

            {/* Правый — два маленьких поста */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {sidePosts.map((p) => (
                <article key={p.id} className="max-w-[584px] rounded-2xl">
                  <Link
                    href={`/${locale}/blog/${p.slug}`}
                    className="group grid grid-cols-[177px_1fr] gap-4 items-start tablet:grid-cols-[112px_1fr] mobile:grid-cols-1"
                  >
                    <div className="relative">
                      <div className="overflow-hidden rounded-[18px]">
                        <Image
                          src={absUrl(BASE, p.image)}
                          alt=""
                          width={177}
                          height={177}
                          className="h-[177px] w-[177px] tablet:h-[112px] tablet:w-[112px] mobile:h-[180px] mobile:w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          unoptimized
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-[20px] leading-[28px] mobile:text-[18px] mobile:leading-[24px] font-medium text-[#2C2738]">
                        {pickTitle(p, locale)}
                      </h4>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Кнопка для мобилы снизу (повтор) */}
        {!isLoading && posts.length > 0 && (
          <div className="mt-8 flex justify-center lg:hidden">
            <Link
              href={`/${locale}/blog`}
              className="hidden mobile:inline-flex border border-[#1D1F1E] rounded-[200px] px-5 py-3 text-[16px] leading-6 text-[#1D1F1E]"
            >
              {t("seeAll")}
              <Icon icon="/arrow_right.svg" width={24} height={24} className="w-6 h-6" />

            </Link>
          </div>
        )}
      </div>
    </section>
  );
}