"use client";

import { useReservationContext } from "@/Context/ReservationContext";
import { useLocale } from "next-intl";
import { useEffect, useMemo } from "react";

type Locale = "ru" | "ky" | "en";
type PageKind = "home" | "all-services";

/** аккуратно читаем город из cookie (если контекст ещё не успел обновиться) */
function readCityFromCookie(locale: Locale): string | null {
  try {
    const m = document.cookie.match(/(?:^|;\s*)selected_city=([^;]+)/);
    if (!m) return null;
    const raw = decodeURIComponent(m[1]);
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const byLocale =
      (parsed[`name_${locale}` as const] as string | undefined) ||
      (parsed.name as string | undefined) ||
      (parsed.name_ru as string | undefined) ||
      (parsed.name_ky as string | undefined) ||
      (parsed.name_en as string | undefined);
    return (byLocale || "").toString().trim() || null;
  } catch {
    return null;
  }
}

function upsertMeta(
  selector: string,
  attr: "content" | "href",
  value: string
) {
  const el = document.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (el) {
    el.setAttribute(attr, value);
  } else {
    // если вдруг тэга нет — создаём (для description/og/twitter это полезно)
    if (selector.startsWith('meta[')) {
      const nameMatch = selector.match(/meta\[(name|property)="([^"]+)"\]/);
      if (!nameMatch) return;
      const m = document.createElement("meta");
      m.setAttribute(nameMatch[1], nameMatch[2]);
      m.setAttribute(attr, value);
      document.head.appendChild(m);
    }
  }
}

/** шаблоны текстов */
function makeHomeTitle(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `Батирлерди жана үйлөрдү ${city} шаарында профессионалдуу тазалоо | арзан баалар | Clean.kg`;
    case "en": return `Professional apartment and house cleaning in ${city} | low prices | Clean.kg`;
    default:   return `Профессиональная уборка квартир и домов в ${city} | низкие цены | Clean.kg`;
  }
}
function makeHomeDesc(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `⭐ Батирлерди, үйлөрдү жана кеңселерди ${city} шаарында профессионалдуу тазалоо | Clean.kg – сиздин клининг сервисиңиз ${city} шаарында!`;
    case "en": return `⭐ Professional cleaning of apartments, houses and offices in ${city} | Clean.kg — your cleaning service in ${city}, Kyrgyzstan!`;
    default:   return `⭐ Профессиональная уборка квартир, домов и офисов в ${city} | Clean.kg – ваш клининговый сервис в ${city}!`;
  }
}

function makeAllServicesTitle(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `${city} шаарындагы бардык клининг кызматтары – Генералдык тазалоо, терезе жуу, химтазалоо, дезинфекция`;
    case "en": return `All cleaning services in ${city} – Deep cleaning, window washing, dry cleaning, disinfection`;
    default:   return `Все клининговые услуги в городе ${city} – Генеральная уборка, мойка окон, химчистка, дезинфекция`;
  }
}
function makeAllServicesDesc(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `${city} шаарында жана Кыргызстан боюнча клининг кызматтарын онлайн заказ кылуу: тазалоо, химтазалоо, терезе жуу, дезинфекция – бардык түрдөгү жайлар үчүн`;
    case "en": return `Online platform to book cleaning services in ${city} and across Kyrgyzstan: cleaning, dry cleaning, window washing, disinfection for all types of premises`;
    default:   return `Онлайн-платформа для заказа клининговых услуг в городе ${city} и Кыргызстане: уборка, химчистка, мойка окон, дезинфекция для всех типов помещений`;
  }
}

export default function CityMetaSync({ page }: { page: PageKind }) {
  const locale = (useLocale().split("-")[0] as Locale) || "ru";
  const { city } = useReservationContext();

  const cityName = useMemo(() => {
    // 1) сперва берём из контекста (он уже локализован под текущий язык)
    const fromCtx = city?.name?.trim();
    if (fromCtx) return fromCtx;

    // 2) иначе — читаем из cookie
    const fromCookie = typeof document !== "undefined" ? readCityFromCookie(locale) : null;
    if (fromCookie) return fromCookie;

    // 3) запасной дефолт
    return locale === "en" ? "Bishkek" : "Бишкек";
  }, [city?.name, locale]);

  const { title, description } = useMemo(() => {
    if (page === "all-services") {
      return {
        title: makeAllServicesTitle(locale, cityName),
        description: makeAllServicesDesc(locale, cityName),
      };
    }
    return {
      title: makeHomeTitle(locale, cityName),
      description: makeHomeDesc(locale, cityName),
    };
  }, [page, locale, cityName]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    // Title
    document.title = title;

    // description
    upsertMeta('meta[name="description"]', "content", description);

    // OG / Twitter — тоже синхронизируем (полезно для шеринга)
    upsertMeta('meta[property="og:title"]', "content", title);
    upsertMeta('meta[property="og:description"]', "content", description);
    upsertMeta('meta[name="twitter:title"]', "content", title);
    upsertMeta('meta[name="twitter:description"]', "content", description);
  }, [title, description]);

  return null;
}