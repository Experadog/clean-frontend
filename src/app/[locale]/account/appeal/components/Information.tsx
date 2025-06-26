import { useTranslations } from "next-intl";
import Image from "next/image";
import { ReservationItemType } from "../Table";

type CompanyType = {
  data: ReservationItemType | null;
};

export const Information = ({ data }: CompanyType) => {
  const t = useTranslations();
  return (
    <div className="px-6 py-8">
      <div className="flex items-center pb-4 gap-6 text-[16px] border-b text-gray-700 tablet:flex-col tablet:justify-center tablet:items-start">
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C]">{t("appealType")}</p>
          <p className="text-[#000000]">{t("call")}</p>
        </div>
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C]">{t("orderType")}</p>
          {data?.reservation_services.length ? (
            data.reservation_services.map((item) => (
              <p key={item.id} className="text-[#000000]">
                {item.service.name_ky ? item.service.name_ky : `${t("notSelected")}`}
              </p>
            ))
          ) : (
            <p className="text-[#000000]">{t("notSelected")}</p>
          )}
        </div>
      </div>
      <div className="mt-6 flex mobile:flex-col items-center gap-6">
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C] text-[16px] font-[500]">{t("company")}</p>
          <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
            <div className="max-w-16 max-h-16">
              <Image
                width={64}
                height={64}
                src={data?.company.logo ?? "/Avatar.svg"}
                alt="Master cleaning"
                className="rounded-full w-16 h-16 object-cover"
              />
            </div>
            <div>
              <p className="font-semibold">{data?.company.name}</p>
              <p className="text-yellow-500 text-[16px]">★★★★☆ (0 {t("reviews")})</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C] text-[16px] font-[500]">{t("manager")}</p>
          <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
            <Image
              width={64}
              height={64}
              src={"/Avatar.svg"}
              alt="Master cleaning"
              className="rounded-full"
            />
            <p className="text-gray-500 mr-[31px]">{t("managerName")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
