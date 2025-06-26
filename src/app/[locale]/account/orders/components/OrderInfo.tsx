import { RegularityEnums } from "@/app/types";
import { formatToCustomString } from "@/utls";
import { useLocale, useTranslations } from "next-intl";
import { User } from "../Orders";
import { ReservationItemType } from "../Table";

type CompanyType = {
  data: ReservationItemType | null;
  user?: User;
};

const objectTypesLocalized: Record<string, Record<number, string>> = {
  ru: {
    1: "Квартира",
    2: "Дом",
    3: "Склад",
    4: "Офис",
    5: "Ком.здание",
    6: "Пром.помещение",
  },
  ky: {
    1: "Батир",
    2: "Үй",
    3: "Камбара",
    4: "Офис",
    5: "Коммерциялык имарат",
    6: "Өндүрүш объектиси",
  },
  en: {
    1: "Apartment",
    2: "House",
    3: "Warehouse",
    4: "Office",
    5: "Commercial building",
    6: "Industrial space",
  },
};

export const OrderInfo = ({ data }: CompanyType) => {
  const t = useTranslations();
  const locale = useLocale();
  return (
    <div className="px-6 pt-8 mb-[375px] flex flex-col">
      <div className="flex mobile:flex-col border-b pb-8 mobile:pb-3">
        <div className="flex flex-col gap-6 border-r mobile:border-r-0 pr-8 pb-8 mobile:pb-3">
          <div>
            <p className="text-base text-[#767E8C]">{t("promoCode")}</p>
            <p className="text-[#535353] text-base capitalize">
              {t("noActivePromo")}
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">{t("dateAndTime")}</p>
            <p>
              {data?.date_time_of_cleaning &&
                formatToCustomString(data?.date_time_of_cleaning)}
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">{t("service")}</p>
            {data?.reservation_services.length ? (
              data?.reservation_services.map((item) => (
                <p key={item.id} className="text-[#000000]">
                  {item.service.name_ky ? item.service.name_ky : `${t("notSelecteds")}`}
                </p>
              ))
            ) : (
              <p>{t("notSelecteds")}</p>
            )}
          </div>
          <div>
            <p className="text-base text-[#767E8C]">{t("discount")}</p>
            <p>0%</p>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-r mobile:border-r-0 mobile:border-t mobile:px-0 mobile:pt-3 px-8 pb-8">
          <div>
            <p className="text-base text-[#767E8C]">{t("workVolume")}</p>
            <p className="flex gap-[150px]">
              {data?.reservation_services.map((item) => (
                <span key={item.id}>
                  {item.cleaning_area}
                  {item.unit}
                </span>
              ))}
              {data?.reservation_services.length ? (
                <span>
                  {data?.reservation_services?.reduce(
                    (
                      sum: number,
                      serviceItem: { cleaning_area?: number; price?: number }
                    ) => {
                      if (!serviceItem.cleaning_area || !serviceItem.price)
                        return sum;
                      return (
                        sum + serviceItem.cleaning_area * serviceItem.price
                      );
                    },
                    0
                  )}
                  С
                </span>
              ) : (
                <span>0 С</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">{t("cleaningRegularity")}</p>
            <p>{RegularityEnums.one_time_cleaning}</p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">{t("objectType")}</p>
            <p>
              {data?.type_of_room
                ? objectTypesLocalized[locale][data?.type_of_room]
                : `${t("notSelected")}`}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 mobile:border-t mobile:px-0 mobile:pt-3 px-8 pb-8 mobile:pb-3">
          <div>
            <p className="text-base text-[#767E8C]">
              {t("additionalInformation")}
            </p>
            <p>
              {data?.additional_information
                ? data?.additional_information
                : `${t("absent")}`}
            </p>
          </div>
        </div>
      </div>
      <div className="pt-8 mobile:pt-3">
        <p className="text-base text-[#767E8C]">{t("executors")}</p>
        <p>{t("notAssignedYet")}</p>
      </div>
    </div>
  );
};
