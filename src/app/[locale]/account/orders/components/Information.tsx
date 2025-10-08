import { useTranslations } from "next-intl";
import Image from "next/image";
import { OrderType, OrderTypesDataProps, TypesOfAppealsDataProps } from "../../appeal/types";

type CompanyType = {
  data: OrderType | null;
  orderTypesData: OrderTypesDataProps[] | undefined;
  typesOfAppealsData: TypesOfAppealsDataProps[] | undefined;
};

export const Information = ({ data, orderTypesData, typesOfAppealsData }: CompanyType) => {
  const t = useTranslations();

  const appealTypeName = typesOfAppealsData?.find(
    (item) => item.id === data?.reservation.type_of_appeal
  )?.name;

  const orderTypeName = orderTypesData?.find(
    (item) => item.id === data?.reservation.order_type
  )?.name;

  return (
    <div className="px-6 py-8 tablet:pb-[95px]">
      <div className="flex items-center pb-4 gap-6 text-[16px] border-b text-gray-700 tablet:flex-col tablet:justify-center tablet:items-start">
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C]">{t("appealType")}</p>
          <p className="text-[#000000]">
            {appealTypeName || t("appealTypeNotSelected")}
          </p>
        </div>
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C]">{t("orderType")}</p>
          <p className="text-[#000000]">
            {orderTypeName || t("orderTypeNotSelected")}
          </p>
        </div>
      </div>
      <div className="mt-6 flex tablet:flex-col items-center tablet:items-start gap-6">
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C] text-[16px] font-[500]">{t("company")}</p>
          <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
            <div className="max-w-16 max-h-16">
              <Image
                width={64}
                height={64}
                src={data?.reservation.company.logo ?? "/avatar.svg"}
                alt="Master cleaning"
                className="rounded-full w-16 h-16 object-cover"
              />
            </div>
            <div>
              <p className="font-semibold">{data?.reservation.company.name}</p>
              <p className="text-yellow-500 text-[16px]">☆☆☆☆☆ (0 {t("reviews")})</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[8px] w-[320px]">
          <p className="text-[#767E8C] text-[16px] font-[500]">{t("manager")}</p>
          <div className="flex items-center gap-4 border p-4 pr-[48px] rounded-lg">
            <Image
              width={64}
              height={64}
              src={data?.reservation?.manager.avatar ?? "/avatar.svg"}
              alt="Master cleaning"
              className="rounded-full"
            />
            <p className="text-gray-500 mr-[31px] whitespace-nowrap">
              {
                data?.reservation.manager
                  ? data?.reservation.manager?.first_name + " " + data?.reservation.manager?.last_name
                  : t("managerName")
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
