"use client";

import { useReservationContext } from "@/Context/ReservationContext";
import { useLocale } from "next-intl";
import { useEffect, useMemo } from "react";

type Locale = "ru" | "ky" | "en";
type PageKind = "home" | "all-services";

// ВАЖНО: только прод-урл
const SITE_URL = ("https://clean.kg").replace(/\/+$/, "");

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

function upsertMeta(selector: string, attr: "content" | "href", value: string) {
  const el = document.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (el) {
    el.setAttribute(attr, value);
  } else {
    // Создаём только обычные <meta>, НО НЕ <link rel=...>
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

// ————— Текстовые шаблоны —————
function makeHomeTitle(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `Батирлерди жана үйлөрдү ${city} шаарында профессионалдуу тазалоо | арзан баалар | Clean.kg`;
    case "en": return `Professional apartment and house cleaning in ${city} | low prices | Clean.kg`;
    default: return `Профессиональная уборка квартир и домов в ${city} | низкие цены | Clean.kg`;
  }
}
function makeHomeDesc(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `⭐ Батирлерди, үйлөрдү жана кеңселерди ${city} шаарында профессионалдуу тазалоо | Clean.kg – сиздин клининг сервисиңиз ${city} шаарында!`;
    case "en": return `⭐ Professional cleaning of apartments, houses and offices in ${city} | Clean.kg — your cleaning service in ${city}, Kyrgyzstan!`;
    default: return `⭐ Профессиональная уборка квартир, домов и офисов в ${city} | Clean.kg – ваш клининговый сервис в ${city}!`;
  }
}
function makeAllServicesTitle(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `${city} шаарындагы бардык клининг кызматтары – Генералдык тазалоо, терезе жуу, химтазалоо, дезинфекция`;
    case "en": return `All cleaning services in ${city} – Deep cleaning, window washing, dry cleaning, disinfection`;
    default: return `Все клининговые услуги в городе ${city} – Генеральная уборка, мойка окон, химчистка, дезинфекция`;
  }
}
function makeAllServicesDesc(locale: Locale, city: string): string {
  switch (locale) {
    case "ky": return `${city} шаарында жана Кыргызстан боюнча клининг кызматтарын онлайн заказ кылуу: тазалоо, химтазалоо, терезе жуу, дезинфекция – бардык түрдөгү жайлар үчүн`;
    case "en": return `Online platform to book cleaning services in ${city} and across Kyrgyzstan: cleaning, dry cleaning, window washing, disinfection for all types of premises`;
    default: return `Онлайн-платформа для заказа клининговых услуг в городе ${city} и Кыргызстане: уборка, химчистка, мойка окон, дезинфекция для всех типов помещений`;
  }
}

// Удаляем/чинем только "плохие" клиентские теги, чтобы не было дублей localhost
function cleanupHead(locale: Locale) {
  const pageUrl = `${SITE_URL}/${locale}/`;

  // 1) Canonical: оставляем только прод, удаляем localhost/нестабильные
  const canonicals = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'));
  if (canonicals.length > 1) {
    canonicals.forEach((lnk) => {
      const href = lnk.getAttribute("href") || "";
      if (!href.startsWith(SITE_URL)) lnk.remove();
    });
  } else if (canonicals.length === 1) {
    const href = canonicals[0].getAttribute("href") || "";
    if (!href.startsWith(SITE_URL)) {
      canonicals[0].setAttribute("href", pageUrl);
    }
  }

  // 2) hreflang: удаляем все alternate, которые не на прод-домен
  const alternates = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"]'));
  alternates.forEach((lnk) => {
    const href = lnk.getAttribute("href") || "";
    if (!href.startsWith(SITE_URL)) lnk.remove();
  });

  // 3) og:url / og:image / twitter:image — только прод и https
  const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (ogUrl && !ogUrl.content.startsWith(SITE_URL)) ogUrl.setAttribute("content", pageUrl);

  const fixHttpsImage = (sel: string) => {
    const el = document.querySelector<HTMLMetaElement>(sel);
    if (!el) return;
    const v = el.content || "";
    // если пусто/localhost/http — заменим на продовый дефолт
    if (!/^https:\/\//i.test(v) || !v.startsWith(SITE_URL)) {
      el.setAttribute("content", `${SITE_URL}/og-default.png`);
    }
  };
  fixHttpsImage('meta[property="og:image"]');
  fixHttpsImage('meta[name="twitter:image"]');
}

export default function CityMetaSync({ page }: { page: PageKind }) {
  const locale = (useLocale().split("-")[0] as Locale) || "ru";
  const { city } = useReservationContext();

  const cityName = useMemo(() => {
    const fromCtx = city?.name?.trim();
    if (fromCtx) return fromCtx;
    const fromCookie = typeof document !== "undefined" ? readCityFromCookie(locale) : null;
    if (fromCookie) return fromCookie;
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

    // Сначала подчистим дубли/localhost в <head>
    cleanupHead(locale);

    // Затем обновим ТОЛЬКО текстовые мета (title/description + og/tw text)
    document.title = title;
    upsertMeta('meta[name="description"]', "content", description);
    upsertMeta('meta[property="og:title"]', "content", title);
    upsertMeta('meta[property="og:description"]', "content", description);
    upsertMeta('meta[name="twitter:title"]', "content", title);
    upsertMeta('meta[name="twitter:description"]', "content", description);
  }, [title, description, locale]);

  return null;
}