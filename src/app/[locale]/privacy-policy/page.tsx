import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL!; // https://clean.kg/api/v1
export const revalidate = 21600;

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

async function fetchPrivacy(): Promise<DocItem | null> {
  try {
    const res = await fetch(`${API_URL}/pages/privacy-policy/?limit=1`, {
      next: { revalidate },
      headers: { accept: "application/json" },
    });
    if (!res.ok) {
      console.error("Privacy fetch failed:", res.status);
      return null;
    }
    const data = (await res.json()) as ApiResp;
    return data.results?.[0] ?? null;
  } catch (e) {
    console.error("Privacy fetch error:", e);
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
        <article
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="text-red-500">Политика не найдена</p>
      )}
    </div>
  );
}