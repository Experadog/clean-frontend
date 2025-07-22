import { useLocale } from "next-intl";

export default function PersonalDataConsentPage() {
  const locale = useLocale();
  const fileMap: Record<string, string> = {
    ru: "/docs/soglasie_ru.pdf",
    ky: "/docs/soglasie_ky.pdf",
    en: "/docs/soglasie_en.pdf",
  };

  const filePath = fileMap[locale] || fileMap["ru"];

  return (
    <div className="w-full h-screen px-4 py-6">
      <iframe
        src={filePath}
        className="w-full h-full"
        title="Согласие на обработку данных"
      />
    </div>
  );
}