"use client";
import { api } from "@/app/axios";
import { AllServiceType } from "@/app/types";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { Raleway } from "next/font/google";
import Image from "next/image";
import { useParams } from "next/navigation";
import Icon from "../UI/icon/icon";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["cyrillic"],
});

export default function AllServices() {
  const t = useTranslations();
  const params = useParams();
  const currentLocale = params.locale as string;
  const router = useRouter();

  const { data } = useQuery({
    queryKey: [],
    queryFn: () => api.get("/directories/services-all/"),
    select: (data) => data.data,
  });

  const handleNavigate = () => {
    router.push(`/all-cleaning-services`);
  }

  return (
    <div className="container">
      <div className="py-[100px] tablet:py-[66px] mobile:py-[32px]">
        <div className="flex flex-row items-center justify-between">
          <div className="flex flex-col gap-[15px]">
            <h2 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px]">
              {t("mainPageTitle3")}
            </h2>
            <p className="text-base text-[#404040] leading-6">
              {t("ourCompanyProvidesAFullRangeOfCleaningServices")}
            </p>
          </div>
          <button onClick={handleNavigate} className="border flex mobile:hidden justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300">
            <p className="text-lg text-[#1D1F1E]">{t("seeAll")}</p>
            <Icon icon={"/arrow_right.svg"} width={24} height={24} className="w-6 h-6"></Icon>
          </button>
        </div>
        <div className="grid grid-cols-6  gap-6 pt-10 tablet:grid-cols-3 mobile:grid-cols-2">
          {data?.results.map((service: AllServiceType) => {
            const name =
              service[`name_${currentLocale}` as keyof AllServiceType] ?? service.name_ky;

            return (
              <div
                key={service.id}
                onClick={() => {
                  if (service.category_id) {
                    Cookies.set("categoryId", String(service.category_id));
                    router.push("/cleaning-companies");
                  } else {
                    alert("Категория не найдена для этой услуги.");
                  }
                }}
                className="flex flex-col gap-2 py-2 px-3 border border-[#EAEAEA] bg-[#F8FBFE] items-center justify-between rounded-xl transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer"
              >
                <Image
                  src={service.icon ? service.icon : "/defaultServiceIcon.svg"}
                  alt="icon"
                  width={56}
                  height={56}
                  className="p-1 h-[56px] w-[56px]"
                  unoptimized
                  loading="lazy"
                />
                <h4 className="text-base text-center text-[#404040] font-semibold">
                  {name}
                </h4>
                <span className={`flex justify-between text-[#7B7B7B] ${raleway.variable}`}>
                  <p>{t("from")}</p>
                  <p className="px-1">{service.min_price}</p>
                  <p>{t("to")}</p>
                  <p className="px-1 text-[#7B7B7B]">{service.max_price}</p>
                </span>
              </div>
            );
          })}

        </div>
        <div className="flex items-center justify-center">
          <button onClick={handleNavigate} className="border hidden w-[65%] mt-5 mb-8 mobile:flex justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300 whitespace-nowrap tablet:h-12">
            <p className="text-lg tablet:text-base leading-6">{t("seeAll")}</p>
            <Icon icon={"/arrow_right.svg"} width={24} height={24} className="w-6 h-6"></Icon>
          </button>
        </div>
      </div>
    </div>
  );
}
