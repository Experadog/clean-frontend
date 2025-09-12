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

type ApiResp = {
  count: number;
  next: string | null;
  previous: string | null;
  results: DocItem[];
};

async function fetchConsent(): Promise<DocItem | null> {
  try {
    const res = await fetch(`${API_URL}/pages/soglasie/?limit=1`, {
      next: { revalidate },
      headers: { accept: "application/json" },
    });
    if (!res.ok) {
      console.error("Consent fetch failed:", res.status);
      return null;
    }
    const data = (await res.json()) as ApiResp;
    return data.results?.[0] ?? null;
  } catch (e) {
    console.error("Consent fetch error:", e);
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
    title: "Согласие на обработку персональных данных — Clean.kg",
    description: "Документ о согласии на обработку персональных данных.",
    robots: { index: true, follow: true },
  };
}

export default async function PersonalDataConsentPage() {
  const locale = await getLocale().catch(() => "ru");
  const doc = await fetchConsent();
  const html = getLocalized(doc, locale);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {html ? (
        <article
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="text-red-500">Согласие не найдено</p>
      )}
    </div>
  );
}