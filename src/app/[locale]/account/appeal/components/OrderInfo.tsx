import { formatDateTimeRu } from "@/utls/formatDateTimeRu";
import {
  // useLocale,
  useTranslations
} from "next-intl";
import { User } from "../Appeal";
import { ReservationItemType } from "../types";
import { CleaningAreaInput } from "./CleaningAreaInput";
import { DiscountInput } from "./DiscountInput";

type CompanyType = {
  data: ReservationItemType | null;
  user?: User;
};

export const OrderInfo = ({ data }: CompanyType) => {
  const t = useTranslations();
  // const locale = useLocale();
  return (

    <>
      <div className="space-y-5">
        <div className="flex gap-4 p-4 tablet:flex-col">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              ПРОМОКОД
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.promo ? data?.promo : "-"}
              disabled
            />
          </div>
          <div className="flex flex-col gap-2 w-[150px] tablet:w-full">
            <label className="text-sm text-[#767E8C]">
              Дата
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.date_time_of_cleaning ? formatDateTimeRu(data?.date_time_of_cleaning) : "-"}
              disabled
            />
          </div>

          <div className="flex flex-col gap-2 w-[150px] tablet:w-full">
            <label className="text-sm text-[#767E8C]">
              Время
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.date_time_of_cleaning ? formatDateTimeRu(data?.date_time_of_cleaning) : "-"}
              disabled
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              Тип помещения
            </label>
            <input
              className="border px-3 py-2 rounded-lg text-black bg-white"
              value={data?.type_of_room ? data?.type_of_room : "-"}
              disabled
            />
          </div>
        </div>

        {data?.reservation_services.map((service, index) => (
          <div
            key={service.id || index}
            className="border border-gray-200 rounded-lg p-4 relative"
          >
            <div className="flex justify-between gap-4 rounded-lg py-3">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  Категория
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={service?.category_id ? service?.category_id : "-"}
                  disabled
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  Услуга
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={service?.service.name_ru ? service?.service.name_ru : "-"}
                  disabled
                  placeholder="Выберите услугу"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  Регулярность уборки
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={data?.regularity ? data?.regularity : "-"}
                  disabled
                />
              </div>
            </div>

            <div className="flex justify-between gap-4 rounded-lg py-3">
              <CleaningAreaInput
                label="Объём работы"
                cleaningArea={service.cleaning_area || 0}
                price={service.price || 0}
              />
              <DiscountInput
                label="Скидка"
                discountValue={
                  service.discount_percentage ||
                  service.discount_currency ||
                  0
                }
                discountType={
                  service.discount_percentage
                    ? "percentage"
                    : "currency"
                }
              />

              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#767E8C]">
                  Коэффициент сложности
                </label>
                <input
                  className="border px-3 py-2 rounded-lg text-black bg-white"
                  value={
                    service.complexity_factor !== null &&
                      service.complexity_factor !== undefined &&
                      service.complexity_factor !== 0
                      ? `${service.complexity_factor}%`
                      : ""
                  }
                  placeholder="%"
                  disabled
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-6 py-8 flex mobile:pb-[300px]">
        <div className="border px-5 pt-4 pb-14 max-w-[397px] rounded-2xl">
          <p className="text-base font-semibold">{t("cash")}</p>
          <p className="text-base font-normal">{t("cashPaymentAfterWork")}</p>
        </div>
      </div>
    </>
  );
};
