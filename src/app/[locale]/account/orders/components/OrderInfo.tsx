import { Locale } from "@/i18n/routing";
import { formatDateLocalized, formatPeriod, formatTime } from "@/utls";
import {
  useLocale,
  useTranslations
} from "next-intl";
import { useCategoriesForAppeal, useTypesOfRooms } from "../../api/hook";
import { CleaningAreaInput } from "../../appeal/components/CleaningAreaInput";
import { DiscountInput } from "../../appeal/components/DiscountInput";
import { OrderType } from "../../appeal/types";
import { User } from "../Orders";

type CompanyType = {
  data: OrderType | null;
  user?: User;
};

export const OrderInfo = ({ data }: CompanyType) => {
  const t = useTranslations();
  const locale = useLocale();

  const { data: typesData } = useTypesOfRooms();
  const { data: categoriesData } = useCategoriesForAppeal();

  const getLocalizedName = (
    items: { id: number; name_ky: string; name_en: string; name_ru: string }[] | undefined,
    id: number | undefined | null,
    locale: string
  ): string => {
    const item = items?.find((i) => i.id === id);
    if (!item) return "-";

    const keyMap: Record<Locale, keyof typeof item> = {
      ru: 'name_ru',
      en: 'name_en',
      ky: 'name_ky',
    };

    const shortLocale = (locale as Locale) ?? 'ky';

    return String(item[keyMap[shortLocale]] ?? "-");
  };

  return (
    <>
      <div className="space-y-5 p-6">
        <div className="grid grid-cols-4 gap-4 p-4 tablet:grid-cols-1 border border-[#CCCCCC] rounded-2xl">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("promoCode")}
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              // value={data?.reservation.promocode ? data?.reservation.promocode : "-"}
              value={"-"}
              disabled
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("date")}
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.reservation.date_time_of_cleaning ? formatDateLocalized(data?.reservation.date_time_of_cleaning, locale as Locale) : "-"}
              disabled
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("time")}
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.reservation.date_time_of_cleaning ? formatTime(data?.reservation.date_time_of_cleaning) : "-"}
              disabled
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("roomType")}
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={getLocalizedName(typesData?.results, data?.reservation.type_of_room, locale)}
              disabled
            />
          </div>
        </div>

        {data?.reservation.reservation_services.map((service, index) => (
          <div
            key={service.id || index}
            className="border border-[#CCCCCC] rounded-2xl p-4 relative"
          >
            <div className="grid grid-cols-3 tablet:grid-cols-1 gap-6 tablet:gap-4 rounded-lg py-3">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  {t("category")}
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={getLocalizedName(categoriesData?.results, service?.category_id, locale)}
                  disabled
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  {t("service")}
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={
                    service?.service
                      ? (service.service_name)
                      : "-"
                  }
                  disabled
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  {t("cleaningRegularity")}
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={data?.reservation.regularity ? formatPeriod(data?.reservation.regularity, locale as Locale) : "-"}
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-3 tablet:grid-cols-1 gap-6 tablet:gap-4 rounded-lg py-3">
              <CleaningAreaInput
                label={t("scopeOfWork")}
                cleaningArea={service.cleaning_area || 0}
                price={service.price || 0}
              />
              <DiscountInput
                label={t("discount")}
                discountValue={
                  service.discount_percentage > 0
                    ? service.discount_percentage
                    : service.discount_currency > 0
                      ? service.discount_currency
                      : 0
                }
                discountType={
                  service.discount_percentage > 0
                    ? "percentage"
                    : service.discount_currency > 0
                      ? "currency"
                      : "none"
                }
              />

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  {t("difficultyFactor")}
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={
                    service.complexity_factor !== null &&
                      service.complexity_factor !== undefined &&
                      service.complexity_factor !== 0
                      ? `x${service.complexity_factor}`
                      : "-"
                  }
                  disabled
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-6 pb-8 tablet:pb-[95px] flex">
        <div className="border px-5 pt-4 pb-14 max-w-[397px] rounded-2xl">
          <p className="text-base font-semibold">{t("cash")}</p>
          <p className="text-base font-normal">{t("cashPaymentAfterWork")}</p>
        </div>
      </div>
    </>
  );
};
