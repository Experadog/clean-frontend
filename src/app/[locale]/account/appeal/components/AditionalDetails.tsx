import { useTranslations } from "next-intl";
import { User } from "../Appeal";
import { ReservationItemType } from "../types";

type CompanyType = {
  data: ReservationItemType | null;
  user?: User;
};

export const AditionalDetails = ({ data }: CompanyType) => {
  const t = useTranslations();
  return (
    <div className="px-6 py-8 mobile:pb-3 flex mobile:flex-col">
      <div className="flex pb-9  mobile:pb-3 mobile:flex-col">
        <div className="flex flex-col gap-6 border-r mobile:border-r-0 mobile:pb-3 pr-8 pb-8 min-w-[270px]">
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">
              {t("inventory")} № {data?.id}
            </p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              {t("noMopAndBucket")}
            </p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              {t("noVacuumCleaner")}
            </p>
          </div>
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">{t("executor")}</p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              {t("againstMaleCleaners")}
            </p>
          </div>
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">{t("animals")}</p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              {t("noCat")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-r mobile:border-r-0 px-8 mobile:px-0 pb-8 mobile:pb-3 mobile:border-t mobile:pt-3">
          <div>
            <p className="text-base text-[#000000] font-medium">
              {t("clientComment")}
            </p>
            <p className="text-sm text-[#667085] font-medium mt-3">
              Здесь будет комментарий клиента
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 px-8 mobile:px-0 pb-8 mobile:pb-0 mobile:border-t mobile:pt-3">
          <div>
            <p className="text-base text-[#000000] font-medium">
              {t("executorComment")}
            </p>
            <p className="text-sm text-[#667085] font-medium mt-3">
              Здесь будет комментарий исполнителя
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
