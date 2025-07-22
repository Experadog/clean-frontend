import { useLocale } from "next-intl";

export default function ContractorOfferPage() {
  const locale = useLocale();
  const fileMap: Record<string, string> = {
    ru: "/docs/contractorOffer_ru.pdf",
    ky: "/docs/contractorOffer_ky.pdf",
    en: "/docs/contractorOffer_en.pdf",
  };

  const filePath = fileMap[locale] || fileMap["ru"];

  return (
    <div className="w-full h-screen px-4 py-6">
      <iframe
        src={filePath}
        className="w-full h-full"
        title="Оферта для Исполнителей"
      />
    </div>
  );
}