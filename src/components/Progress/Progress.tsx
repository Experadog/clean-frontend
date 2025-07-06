import { useTranslations } from "next-intl";

export default function Progress() {
  const t = useTranslations();
  return (
    <div className="bg-[#1A78F2] mt-[50px]">
      <div className="container mx-auto">
        <div className="grid grid-cols-4 tablet:grid-cols-2 mobile:grid-cols-1 text-center">
          <div className="py-[78px]">
            <h4 className="text-5xl text-white font-normal leading-[60px]">
              {t("24/7")}
            </h4>
            <p className="text-base font-normal leading-[26px] text-white pt-[16px]">
              {t("nonStopOperation")}
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-white font-normal leading-[60px]">
              {t("50+")}
            </h4>
            <p className="text-base font-normal leading-[26px] text-white pt-[16px]">
              {t("companiesInOurDatabase")}
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-white font-normal leading-[60px]">
              {t("100+")}
            </h4>
            <p className="text-base font-normal leading-[26px] text-white pt-[16px]">
              {t("availableSlotsDaily")}
            </p>
          </div>
          <div className="py-[78px]">
            <h4 className="text-5xl text-white font-normal leading-[60px]">
              {t("15%")}
            </h4>
            <p className="text-base font-normal leading-[26px] text-white pt-[16px]">
              {t("averageDiscountOnThePlatform")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
