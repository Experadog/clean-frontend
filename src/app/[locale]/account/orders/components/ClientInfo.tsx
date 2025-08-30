import { normalizePhoneNumber } from "@/utls";
import { useTranslations } from "next-intl";
import { OrderType } from "../../appeal/types";
import { User } from "../Orders";

type CompanyType = {
  data: OrderType | null;
  user: User;
};

export const ClientInfo = ({ data }: CompanyType) => {
  const t = useTranslations();

  return (
    <div className="">
      <div className="flex flex-wrap tablet:flex-col gap-5 p-6">
        <div className="grid grid-cols-3 tablet:grid-cols-1 gap-5 w-full">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("surname")}
            </label>
            <input
              value={data?.reservation.last_name ? data?.reservation.last_name : t("surname")}
              placeholder={t("surname")}
              className="border px-3 py-2 rounded-lg text-black bg-white w-full"
              disabled
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("name")}
            </label>
            <input
              value={data?.reservation.first_name ? data?.reservation.first_name : t("name")}
              placeholder={t("name")}
              className="border px-3 py-2 rounded-lg text-black bg-white w-full"
              disabled
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              {t("patronymic")}
            </label>
            <input
              value={data?.reservation.patronymic ? data?.reservation.patronymic : t("patronymic")}
              placeholder={t("patronymic")}
              className="border px-3 py-2 rounded-lg text-black bg-white w-full"
              disabled
            />
          </div>
        </div>

        <div className="grid grid-cols-3 tablet:grid-cols-1 gap-5 w-full">
          <div className="flex flex-col gap-4 w-full">
            {Array.isArray(data?.reservation.phones) && data.reservation.phones.length > 0 ? (
              data.reservation.phones.map((phoneObj, index) => (
                <div key={index} className="w-full">
                  <label
                    className="flex justify-between text-sm text-[#767E8C] mb-1 select-none"
                    htmlFor={`phone-${index}`}
                  >
                    {t("phone")}
                    {phoneObj.is_whatsapp && (
                      <span
                        title="WhatsApp"
                        className="text-green-600 font-semibold text-sm"
                      >
                        WhatsApp
                      </span>
                    )}
                  </label>
                  <input
                    id={`phone-${index}`}
                    type="tel"
                    value={normalizePhoneNumber(phoneObj.phone)}
                    className="border px-3 py-2 rounded-lg text-black bg-white w-full"
                    disabled
                  />
                </div>
              ))
            ) : (
              <>
                <label className="text-sm text-[#767E8C]" htmlFor="phone-empty">
                  {t("phone")}
                </label>
                <input
                  id="phone-empty"
                  type="tel"
                  value={t("phone")}
                  className="border px-3 py-2 rounded-lg text-black bg-white w-full"
                  disabled
                />
              </>
            )}
          </div>
        </div>



      </div>

      <div className="flex flex-col gap-5 mt-8 border-t p-6 tablet:pb-[95px]">
        <div className="w-full flex flex-col gap-2">
          <label className="text-sm text-[#767E8C]">
            {t("address")}
          </label>
          <input
            value={
              data?.reservation.address
                ? [
                  data.reservation.address.city?.name,
                  data.reservation.address.address && `${t("street")} ${data.reservation.address.address}`,
                  data.reservation.address.house_number && `${t("houseSmall")} ${data.reservation.address.house_number}`,
                  data.reservation.address.number_of_apartments && `${t("apartment")} ${data.reservation.address.number_of_apartments}`,
                  data.reservation.address.entrance_number && `${t("entrance")}${data.reservation.address.entrance_number}`,
                  data.reservation.address.floor && `${t("floorNumber")}${data.reservation.address.floor}`,
                  data.reservation.address.intercom_code && `${t("intercom")} ${data.reservation.address.intercom_code}`,
                ]
                  .filter(Boolean)
                  .join(", ")
                : t("address")
            }
            disabled
            className="border px-6 py-7 rounded-lg text-black bg-white"
          />
        </div>
        <div className="w-full flex flex-col gap-2">
          <label className="text-sm text-[#767E8C]">
            {t("additionalInformation")}
          </label>
          <input
            value={data?.reservation.additional_information ? data?.reservation.additional_information : t("additionalInformation")}
            disabled
            className="border px-6 py-7 rounded-lg text-black bg-white"
          />
        </div>
      </div>
    </div>
  );
};
