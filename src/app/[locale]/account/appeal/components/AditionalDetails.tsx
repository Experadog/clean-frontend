// import Icon from "@/components/UI/icon/icon";
import { useLocale, useTranslations } from "next-intl";
import { useServicesAdditionalDetails } from "../../api/hook";
import { User } from "../Appeal";
import { AppealType, SelectionsType, ServicesAdditionalDetails } from "../types";

type CompanyType = {
  data: AppealType | null;
  user?: User;
};

export const AditionalDetails = ({ data }: CompanyType) => {
  const t = useTranslations();
  const locale = useLocale() ?? "ky";

  const { data: serviceDetails } = useServicesAdditionalDetails();

  const getLocalized = (
    obj: Partial<SelectionsType | ServicesAdditionalDetails>,
    baseKey: "name"
  ): string => {
    const key = `${baseKey}_${locale}` as keyof typeof obj;
    return (obj[key] as string) ?? (obj[`${baseKey}_ru`] as string) ?? "-";
  };

  const selectedIds = data?.additionally ?? [];

  return (
    <div className="px-6 py-8 tablet:pb-3 flex tablet:flex-col">
      <div className="flex flex-col pb-9 tablet:pb-[100px] w-full">
        <div className="grid grid-cols-3 tablet:grid-cols-1 gap-6 border-b tablet:pb-3 pr-8 pb-8 min-w-[270px]">
          {serviceDetails?.results?.map((service: ServicesAdditionalDetails) => {
            const filteredSelections = service.selections.filter(sel =>
              selectedIds.includes(sel.id)
            );

            if (filteredSelections.length === 0) {
              return null;
            }

            return (
              <div key={service.id}>
                <div className="flex items-center gap-[10px]">
                  <p className="text-xl font-medium text-[#1B1C1F]">
                    {getLocalized(service, "name")}
                  </p>
                  {/* <Icon icon="/descOfAdd.svg" width={20} height={20} /> */}
                </div>

                {filteredSelections.map((sel: SelectionsType) => (
                  <p
                    key={sel.id}
                    className="text-[#767E8C] text-base font-normal mt-3"
                  >
                    {getLocalized(sel, "name")}
                  </p>
                ))}
              </div>
            );
          })}
        </div>

        <div className="mt-[30px]">
          <p className="text-base text-[#767E8C] font-medium">{t("clientComment")}</p>
          <p className="text-sm text-[#000000] font-medium mt-3 p-6 border dorder-[#C1C9D2] rounded-xl">
            {data?.address.additional_information ? data?.address.additional_information : "Здесь будет комментарий клиента"}
          </p>
        </div>
      </div>
    </div>
  );
};
