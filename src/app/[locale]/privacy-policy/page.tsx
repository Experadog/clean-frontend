import { useLocale } from "next-intl";

export default function PrivacyPolicyPage() {
  const locale = useLocale();
  const fileMap: Record<string, string> = {
    ru: "/docs/politika_ru.pdf",
    ky: "/docs/politika_ky.pdf",
    en: "/docs/politika_en.pdf",
  };

  const filePath = fileMap[locale] || fileMap["ru"];

  return (
    <div className="w-full h-screen px-4 py-6">
      <iframe
        src={filePath}
        className="w-full h-full"
        title="Политика конфиденциальности"
      />
    </div>
  );
}

