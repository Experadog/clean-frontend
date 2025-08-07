import { normalizePhoneNumber } from "@/utls";
import { useTranslations } from "next-intl";
import { AppealType } from "../../appeal/types";
import { User } from "../Orders";

type CompanyType = {
  data: AppealType | null;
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
              value={data?.last_name ? data?.last_name : t("surname")}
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
              value={data?.first_name ? data?.first_name : t("name")}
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
              value={data?.patronymic ? data?.patronymic : t("patronymic")}
              placeholder={t("patronymic")}
              className="border px-3 py-2 rounded-lg text-black bg-white w-full"
              disabled
            />
          </div>
        </div>

        <div className="grid grid-cols-3 tablet:grid-cols-1 gap-5 w-full">
          <div className="flex flex-col gap-4 w-full">
            {Array.isArray(data?.phones) && data.phones.length > 0 ? (
              data.phones.map((phoneObj, index) => (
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
              data?.address
                ? [
                  data.address.city?.name,
                  data.address.address && `${t("street")} ${data.address.address}`,
                  data.address.house_number && `${t("houseSmall")} ${data.address.house_number}`,
                  data.address.number_of_apartments && `${t("apartment")} ${data.address.number_of_apartments}`,
                  data.address.entrance_number && `${t("entrance")}${data.address.entrance_number}`,
                  data.address.floor && `${t("floorNumber")}${data.address.floor}`,
                  data.address.intercom_code && `${t("intercom")} ${data.address.intercom_code}`,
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
            value={data?.additional_information ? data?.additional_information : t("additionalInformation")}
            disabled
            className="border px-6 py-7 rounded-lg text-black bg-white"
          />
        </div>
      </div>
    </div>
  );
};
