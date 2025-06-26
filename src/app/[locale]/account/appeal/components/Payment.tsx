import { useTranslations } from "next-intl";

export const Payment = () => {
  const t = useTranslations();
  return (
    <div className="px-6 py-8 flex mobile:pb-[300px]">
      <div className="border px-5 pt-4 pb-14 max-w-[397px] rounded-2xl">
        <p className="text-base font-semibold">{t("cash")}</p>
        <p className="text-base font-normal">{t("cashPaymentAfterWork")}</p>
      </div>
    </div>
  );
};
