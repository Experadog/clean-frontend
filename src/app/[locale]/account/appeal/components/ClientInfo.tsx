import { normalizePhoneNumber } from "@/utls";
import { User } from "../Appeal";
import { ReservationItemType } from "../types";

type CompanyType = {
  data: ReservationItemType | null;
  user: User;
};

export const ClientInfo = ({ data }: CompanyType) => {
  // const t = useTranslations();

  return (
    <>
      <div className="flex flex-wrap gap-5 p-6">
        <div className="flex flex-wrap gap-5 w-full">
          <div className="w-[33%] flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              Фамилия
            </label>
            <input
              value={data?.last_name ? data?.last_name : "Фамилия"}
              placeholder="Фамилия"
              className="border px-3 py-2 rounded-lg text-black bg-white"
              disabled
            />
          </div>

          <div className="w-[33%] flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              Имя
            </label>
            <input
              value={data?.first_name ? data?.first_name : "Имя"}
              placeholder="Имя"
              className="border px-3 py-2 rounded-lg text-black bg-white"
              disabled
            />
          </div>
          <div className="w-[33%] flex flex-col gap-2">
            <label className="text-sm text-[#767E8C]">
              Отчество
            </label>
            <input
              value={data?.patronymic ? data?.patronymic : "Отчество"}
              placeholder="Отчество"
              className="border px-3 py-2 rounded-lg text-black bg-white"
              disabled
            />
          </div>
        </div>

        <div className="flex gap-5 w-full">
          <div className="flex flex-col gap-2 w-1/3">
            <label className="text-sm text-[#767E8C]">
              {"Телефон"}
            </label>
            {data?.phones ? (
              data?.phones.map((_, index) => (
                <div key={index} className="w-full relative">
                  <input
                    type="tel"
                    value={normalizePhoneNumber(data?.phones[index].phone)}
                    className="flex-1"
                  />
                </div>
              ))
            ) : ("Телефон")}
          </div>
          <div className="w-1/3" />
        </div>
      </div>

      <div className="flex flex-col gap-5 mt-8 border-t p-6">
        <div className="w-full flex flex-col gap-2">
          <label className="text-sm text-[#767E8C]">
            Имя
          </label>
          <input
            value={data?.address ? data?.address : "Адрес"}
            disabled
            className="border px-6 py-7 rounded-lg text-black bg-white"
          />
        </div>
        <div className="w-full flex flex-col gap-2">
          <label className="text-sm text-[#767E8C]">
            Имя
          </label>
          <textarea
            value={data?.additional_information ? data?.additional_information : "Дополнительная информация"}
            disabled
            className="border px-3 py-2 rounded-lg text-black bg-white"
          />
        </div>
      </div>
    </>
    // <div className="px-6 py-8 flex mobile:flex-col">
    //   <div className="flex flex-col gap-6 border-r mobile:border-none pr-8 pb-8">
    //     <div>
    //       <p className="text-base text-[#767E8C]">{t("fullName")}</p>
    //       <p className="text-[#535353] text-base capitalize">
    //         {user.first_name} {user.last_name}
    //       </p>
    //     </div>
    //     <div>
    //       <p className="text-base text-[#767E8C]">{t("email")}</p>
    //       <p>{user.email ? user.email : "-"}</p>
    //     </div>
    //     <div>
    //       <div className="flex gap-[100px]">
    //         <p className="text-base text-[#767E8C]">{t("phone")}</p>
    //         <p className="flex items-center gap-2">
    //           <input className="w-[18px] h-[18px]" type="checkbox" />
    //           Whatsapp
    //         </p>
    //       </div>
    //       <p>+{user.phone}</p>
    //     </div>
    //   </div>

    //   <div className="flex flex-col gap-6 border-r px-8 mobile:px-0 pb-8 mobile:pt-3 mobile:border-r-0 mobile:border-t">
    //     <div>
    //       <p className="text-base text-[#767E8C]">{t("address")}</p>
    //       <p>{address ?? `${t("addressNotFound")}`}</p>
    //     </div>
    //     <div>
    //       <p className="text-base text-[#767E8C]">{t("additionalInformation")}</p>
    //       <p>
    //         {data?.additional_information
    //           ? data?.additional_information
    //           : `${t("absent")}`}
    //       </p>
    //     </div>
    //   </div>
    // </div>
  );
};
