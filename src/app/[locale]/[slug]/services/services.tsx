import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { CategoryType, ServiceItemType } from "../types";

interface ServicesProps {
  servicesData: Record<number, ServiceItemType[]>;
  categoriesData: CategoryType[];
}

export default function Services({
  servicesData,
  categoriesData,
}: ServicesProps) {
  const params = useParams();
  const currentLocale = params.locale as string;
  const t = useTranslations();

  if (!servicesData) return null;
  if (!categoriesData) return null;

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="service">
        <div className="flex justify-between items-center mobile:flex-col">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t("services")}
          </h2>
          {categoriesData?.length ? (
            <div className="min-w-[315px] mobile:w-full mobile:min-w-[10px] mobile:mt-[10px] relative">
              {/* <input
                type="text"
                placeholder="Поиск"
                className="w-full pl-[18px] py-[15px] border rounded-[10px] focus:outline-none bg-[#FAFAFA]"
              />
              <Icon
                width={24}
                height={24}
                icon="/account_search_icon.svg"
                style="absolute right-[13px] top-[15px]"
              /> */}
            </div>
          ) : (
            <></>
          )}
        </div>
        {categoriesData?.length ? (
          <>
            {categoriesData.map((cat) => (
              <div key={cat.id}>
                <div className="flex gap-2 items-center mt-6">
                  <Icon width={32} height={32} icon={cat.icon} />
                  <h3 className="text-xl">
                  {(cat[`name_${currentLocale}` as keyof typeof cat] as string) ?? cat.name_ky}
                  </h3>
                </div>
                <div className="flex gap-4 text-[#000000] overflow-x-auto">
                  {servicesData[cat.id]?.length ? (
                    servicesData[cat.id].map((item: ServiceItemType) => (
                      <div
                        className="flex flex-col items-center justify-between w-[194px] min-w-[194px] h-[122px] min-h-[122px] rounded-[7px] px-5 py-[14px] hover:cursor-pointer bg-[#F1F1F1] transition duration-300 hover:scale-95 mt-6 relative"
                        key={item.id}
                      >
                        <div
                          className="text-center line-clamp-2 max-w-[26ch]"
                          title={
                            item.service[
                            `name_${currentLocale}` as keyof typeof item.service
                            ] ?? item.service.name_ky
                          }
                        >
                          {item.service[
                            `name_${currentLocale}` as keyof typeof item.service
                          ] ?? item.service.name_ky}
                        </div>

                        <div className="bg-[#ABABAB] min-w-[100px] min-h-[1px] absolute top-[55%] left-[48px]"></div>

                        <div className="text-center font-bold">
                          {item.unit !== "m2" ? (
                            <p className="text-xs text-[#000000] p-0 m-0">
                              {item.price} сом
                            </p>
                          ) : (
                            <p className="text-xs text-[#000000] p-0 m-0">
                              {item.price} сом/{item.unit}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#767E8C]">{t("emptyServices")}</p>
                  )}
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
            <Image
              src="/noServices.svg"
              alt="no services"
              width={132}
              height={132}
            />
            <p className="text-[#767E8C] font-normal text-base">
              {t("emptyServices")}
            </p>
          </div>
        )}
        {categoriesData?.length ? (
          <button className="hidden text-base mt-6 border w-full text-[#222222] justify-center rounded-[100px] py-3 border-black-600 mobile:flex hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
}
