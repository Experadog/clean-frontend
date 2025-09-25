"use client";

import { Link, useRouter } from "@/i18n/routing";
import { formatDateLong } from "@/utls/formatDateLong";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { BlogPost, Locale } from "../types";


function pickByLocale(
  obj: BlogPost,
  locale: Locale,
  ru: keyof BlogPost,
  ky: keyof BlogPost,
  en: keyof BlogPost
): string {
  return (
    (locale === "ru" && (obj[ru] as string)) ||
    (locale === "ky" && (obj[ky] as string)) ||
    (obj[en] as string) ||
    (obj[ru] as string) ||
    ""
  );
}

type Props = {
  locale: Locale;
  posts: BlogPost[];
  total: number;
  page: number;
  pageSize: number;
};

export default function BlogIndexClient({ locale, posts, total, page, pageSize }: Props) {
  const t = useTranslations();
  const router = useRouter();
  const currentLocale = (useLocale().split("-")[0] as Locale) || locale;
  const topRef = useRef<HTMLDivElement | null>(null);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const goPage = (p: number) => {
    const pClamped = Math.max(1, Math.min(p, totalPages));
    router.replace(`/blog${pClamped > 1 ? `?page=${pClamped}` : ""}`, {
      locale: currentLocale,
      scroll: false,
    });
  };

  const getPageItems = (total: number, current: number): (number | "…")[] => {
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const cur = Math.min(Math.max(1, current), total);
    const start = cur === 1 ? 1 : Math.min(cur, total - 2);

    const windowPages = [start, start + 1, start + 2].filter(n => n >= 1 && n <= total);

    const items: (number | "…")[] = [];

    if (start > 1) {
      items.push(1, "…");
    }

    items.push(...windowPages);

    const lastInWindow = windowPages[windowPages.length - 1];
    if (lastInWindow < total) {
      items.push("…", total);
    }

    return items;
  };

  useEffect(() => {
    const el = topRef.current;
    if (typeof window === "undefined") return;

    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [page]);

  return (
    <>
      <div ref={topRef} />
      <section className="py-10 bg-[#CCE9FB] flex flex-col items-center justify-center gap-5 h-[290px] bg-[url('/linesBg.png')]">
        <div className="container flex flex-col items-center justify-center gap-5">
          <h1 className="text-4xl text-[#1E293B] font-semibold">
            {t("blogTitle") || "Блог"}
          </h1>
          <p className="text-lg text-[#1E293B] tablet:text-center">
            {t("blogDescription") || "На странице блога вы можете ознакомиться с различными статьями"}
          </p>
        </div>
      </section>

      <div className="container mx-auto">
        <section className="mt-[100px] mb-12">
          <p className="text-[#1E293B] font-extrabold text-4xl">
            {t("blogSubtitle") || "Интересные статьи"}
          </p>
          <p className="text-[#1E293B] font-normal text-lg">
            {t("blogSubtitleDescr") || "Описание для всех статей"}
          </p>
        </section>

        <section className="grid grid-cols-3 gap-5 tablet:grid-cols-2 mobile:grid-cols-1">
          {posts.map((p) => {
            const title = pickByLocale(p, currentLocale, "title_ru", "title_ky", "title_en");

            return (
              <article key={p.id} className="border rounded-xl overflow-hidden bg-white transform transition-transform duration-300 hover:scale-105">
                <Link href={{ pathname: `/blog/${p.slug}` }} locale={currentLocale}>
                  <Image
                    src={p.image || "/blogGrayBg.png"}
                    alt={title || "cover"}
                    width={800}
                    height={450}
                    className="w-full h-48 object-cover cursor-pointer"
                  />
                </Link>
                <div className="p-4">
                  <time className="text-xs text-gray-500 block mb-2">{formatDateLong(p.published_date ?? "", currentLocale) || "\u00A0"}</time>
                  <h2 className="text-lg font-semibold mb-2">
                    <Link href={{ pathname: `/blog/${p.slug}` }} locale={currentLocale}>
                      {title || "—"}
                    </Link>
                  </h2>
                  <div className="flex items-center gap-2">
                    <Link
                      href={{ pathname: `/blog/${p.slug}` }}
                      locale={currentLocale}
                      className="text-[#303030] text-lg font-semibold hover:underline"
                    >
                      {t("readMore") || "Подробнее"}
                    </Link>
                    <Image
                      src="/blogRightArrow.svg"
                      alt="arrow"
                      width={20}
                      height={10}
                      className="w-5 h-[10px]"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </section>
        {/* Пагинация */}
        <nav className="flex items-center justify-center my-20 tablet:my-12" aria-label="Pagination">
          <ul className="flex items-center gap-5 tablet:gap-3">
            {/* Prev */}
            <li>
              <button
                onClick={() => goPage(page - 1)}
                disabled={page <= 1}
                className="flex items-start justify-center text-xl text-[#1E293B] disabled:opacity-30 hover px-2 hover:bg-[#F6F6F6] rounded-lg"
                aria-label={"Назад"}
              >
                ⟨
              </button>
            </li>

            {/* Номера страниц */}
            {getPageItems(totalPages, page).map((it, idx) =>
              it === "…" ? (
                <li key={`dots-${idx}`} className="text-[#9aa4b2] select-none text-2xl">
                  …
                </li>
              ) : (
                <li key={it}>
                  <button
                    onClick={() => goPage(it)}
                    aria-current={it === page ? "page" : undefined}
                    className={
                      it === page
                        ? "w-12 h-12 tablet:w-10 tablet:h-10 rounded-2xl bg-[#0B63E6] text-white text-2xl tablet:text-base " +
                        "flex items-center justify-center shadow-sm"
                        : "text-[#1E293B] text-2xl tablet:text-base px-2 py-2 hover:text-[#0B63E6] focus:outline-none " +
                        "focus-visible:ring-2 focus-visible:ring-[#0B63E6] rounded-md"
                    }
                  >
                    {it}
                  </button>
                </li>
              )
            )}

            {/* Next */}
            <li>
              <button
                onClick={() => goPage(page + 1)}
                disabled={page >= totalPages}
                className="flex items-start justify-center text-xl text-[#1E293B] disabled:opacity-30 hover px-2 hover:bg-[#F6F6F6] rounded-lg"
                aria-label={"Вперёд"}
              >
                ⟩
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}