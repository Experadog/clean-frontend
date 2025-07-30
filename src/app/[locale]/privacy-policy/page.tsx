"use client";
import { getPrivacyPolicy } from "@/api";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";

export default function PrivacyPolicyPage() {
  const locale = useLocale();
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await getPrivacyPolicy();
        const item = data?.results?.[0];

        if (!item) {
          setError("Политика не найдена");
        } else {
          const localizedText = item[`text_${locale}`] || item.text_ky || "";
          setContent(localizedText);
        }
      } catch (err) {
        console.error(err);
        setError("Ошибка загрузки политики конфиденциальности");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [locale]);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {loading && <p>Загрузка...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {content && (
        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      )}
    </div>
  );
}

