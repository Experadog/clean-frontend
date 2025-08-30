import { formatPhoneNumber } from "@/utls";
import { useTranslations } from "next-intl";
import { OrderType } from "../../appeal/types";

type ExecutorsType = {
  data: OrderType | null;
};

export const Executors = ({ data }: ExecutorsType) => {
  const t = useTranslations();

  return (
    <div className="flex justify-center mobile:justify-start items-center flex-col gap-6 p-[200px] mobile:px-3 mobile:pt-[100px] mobile:pb-[180px] mobile:gap-3">
      <h3 className="text-3xl mobile:text-2xl font-medium text-center">
        {t("executorsNotAssigned")}
      </h3>
      <p className="text-xl mobile:text-base font-normal text-center">
        {t("pleaseWaitManagerAssigns")}
      </p>
      <button className="bg-[#0094EE] px-6 py-4 rounded-[48px] text-white transition duration-200 hover:scale-105 active:scale-90">
        <span>{data?.reservation.company.phone ? formatPhoneNumber(data?.reservation.company.phone) : "Номер компании"}</span>
      </button>
    </div>
  );
};
