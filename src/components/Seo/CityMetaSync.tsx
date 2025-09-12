"use client";

import { useReservationContext } from "@/Context/ReservationContext";
import { useLocale } from "next-intl";
import { useEffect, useMemo } from "react";

type Locale = "ru" | "ky" | "en";
type PageKind = "home" | "all-services";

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

function upsertMeta(selector: string, value: string) {
  const el = document.querySelector(selector) as HTMLMetaElement | null;
  if (el) {
    el.setAttribute("content", value);
  } else if (selector.startsWith('meta[')) {
    const m = selector.match(/meta\[(name|property)="([^"]+)"\]/);
    if (!m) return;
    const tag = document.createElement("meta");
    tag.setAttribute(m[1], m[2]);
    tag.setAttribute("content", value);
    document.head.appendChild(tag);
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
    return page === "all-services"
      ? { title: makeAllServicesTitle(locale, cityName), description: makeAllServicesDesc(locale, cityName) }
      : { title: makeHomeTitle(locale, cityName), description: makeHomeDesc(locale, cityName) };
  }, [page, locale, cityName]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    document.title = title;
    upsertMeta('meta[name="description"]', description);
    upsertMeta('meta[property="og:title"]', title);
    upsertMeta('meta[property="og:description"]', description);
    upsertMeta('meta[name="twitter:title"]', title);
    upsertMeta('meta[name="twitter:description"]', description);

  }, [title, description]);

  return null;
}