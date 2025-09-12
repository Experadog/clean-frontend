import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "https://clean.kg/api/v1").replace(/\/+$/, "");

type DocItem = {
  id: number;
  created: string;
  modified: string;
  text?: string;
  text_ru?: string;
  text_ky?: string;
  text_en?: string;
};
type ApiResp = { count: number; next: string | null; previous: string | null; results: DocItem[] };

async function fetchPrivacy(): Promise<DocItem | null> {
  const url = `${API_URL}/pages/privacy-policy/?limit=1`;
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 5000); // таймаут на всякий случай
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",              // без кэша, раз страница динамическая
      signal: controller.signal,
    }).catch((e) => {
      console.error("Privacy fetch network error:", e);
      return null;
    });
    clearTimeout(t);
    if (!res || !res.ok) {
      console.error("Privacy fetch status:", res?.status);
      return null;
    }
    const data = (await res.json()) as ApiResp;
    return data.results?.[0] ?? null;
  } catch (e) {
    console.error("Privacy fetch error (outer):", e);
    return null;
  }
}

function getLocalized(item: DocItem | null, locale: string): string {
  if (!item) return "";
  const map: Record<string, string | undefined> = {
    ru: item.text_ru,
    ky: item.text_ky,
    en: item.text_en,
  };
  return map[locale] || item.text || "";
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Политика конфиденциальности — Clean.kg",
    description: "Документ о политике обработки персональных данных.",
  };
}

export default async function PrivacyPolicyPage() {
  const locale = await getLocale().catch(() => "ru");
  const doc = await fetchPrivacy();
  const html = getLocalized(doc, locale);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {html ? (
        <article className="prose max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <p className="text-red-500">Политика не найдена</p>
      )}
    </div>
  );
}