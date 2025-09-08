import { formatPhoneNumber } from "@/utls";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { OrderType } from "../../appeal/types";

type ExecutorsType = {
  data: OrderType | null;
};

export const Executors = ({ data }: ExecutorsType) => {
  const t = useTranslations();

  const foreman = data?.foreman ?? null;
  const hasForeman =
    !!foreman &&
    (Boolean(foreman.first_name?.trim()) ||
      Boolean(foreman.last_name?.trim()) ||
      Boolean(foreman.avatar));

  const performers = data?.performers ?? [];
  const performersEmpty = !Array.isArray(performers) || performers.length === 0;

  const manager = data?.reservation?.manager ?? null;
  const hasManager =
    !!manager &&
    (Boolean(manager.first_name?.trim()) ||
      Boolean(manager.last_name?.trim()) ||
      Boolean(manager.avatar));

  const companyPhone =
    data?.reservation?.company?.phone
      ? formatPhoneNumber(data.reservation.company.phone)
      : t("companyNumber");

  if (!hasForeman && performersEmpty) {
    return (
      <div className="flex justify-center mobile:justify-start items-center flex-col gap-6 p-[200px] mobile:px-3 mobile:pt-[100px] mobile:pb-[180px] mobile:gap-3">
        <h3 className="text-3xl mobile:text-2xl font-medium text-center">
          {t("executorsNotAssigned")}
        </h3>
        <p className="text-xl mobile:text-base font-normal text-center">
          {t("pleaseWaitManagerAssigns")}
        </p>
        <button className="bg-[#0094EE] px-6 py-4 rounded-[48px] text-white transition duration-200 hover:scale-105 active:scale-90">
          <span>{companyPhone}</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex tablet:flex-col tablet:gap-4 items-start justify-between p-8 tablet:pb-[100px]">
        {/* Бригадир */}
        <div className="flex flex-col gap-4 max-w-[346px] tablet:w-full">
          <p className="text-[#767E8C] font-medium text-base">{t("foreman")}</p>

          {hasForeman ? (
            <div className="flex items-center gap-3">
              <Image
                src={foreman?.avatar ?? "/avatar.svg"}
                alt="foreman avatar"
                width={48}
                height={48}
                className="w-12 h-12 rounded-full"
              />
              {(foreman?.first_name ?? "") + " " + (foreman?.last_name ?? "")}
            </div>
          ) : (
            <p>{t("foremanNotAppointed")}</p>
          )}
        </div>

        {/* Исполнители */}
        <div className="flex flex-col gap-4 max-w-[346px] pl-[40px] border-[#EDEDED] border-l tablet:pl-0 tablet:pt-[20px] tablet:border-t tablet:w-full tablet:border-l-0">
          <p className="text-[#767E8C] font-medium text-base">{t("performers")}</p>

          {!performersEmpty ? (
            performers.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <Image
                  src={item.avatar ?? "/avatar.svg"}
                  alt="performer avatar"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full"
                />
                {(item.first_name ?? "") + " " + (item.last_name ?? "")}
              </div>
            ))
          ) : (
            <p>{t("performersNotAppointed")}</p>
          )}
        </div>

        {/* Менеджер */}
        <div className="flex flex-col gap-4 max-w-[346px] pl-[40px] border-[#EDEDED] border-l tablet:pl-0 tablet:pt-[20px] tablet:border-t tablet:w-full tablet:border-l-0">
          <p className="text-[#767E8C] font-medium text-base">{t("companyManager")}</p>

          {hasManager ? (
            <div className="flex items-center gap-3">
              <Image
                src={manager?.avatar ?? "/avatar.svg"}
                alt="manager avatar"
                width={48}
                height={48}
                className="w-12 h-12 rounded-full"
              />
              {(manager?.first_name ?? "") + " " + (manager?.last_name ?? "")}
            </div>
          ) : (
            <p>{t("companyManagerNotAppointed")}</p>
          )}
        </div>
      </div>
    </>
  );
};