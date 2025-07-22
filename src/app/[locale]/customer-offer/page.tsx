import { useLocale } from "next-intl";

export default function CustomerOfferPage() {
  const locale = useLocale();
  const fileMap: Record<string, string> = {
    ru: "/docs/customerOffer_ru.pdf",
    ky: "/docs/customerOffer_ky.pdf",
    en: "/docs/customerOffer_en.pdf",
  };

  const filePath = fileMap[locale] || fileMap["ru"];

  return (
    <div className="w-full h-screen px-4 py-6">
      <iframe
        src={filePath}
        className="w-full h-full"
        title="Оферта для Заказчиков"
      />
    </div>
  );
}