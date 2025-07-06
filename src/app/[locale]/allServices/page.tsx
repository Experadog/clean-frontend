"use client";
import { api } from "@/app/axios";
import { AllServiceType } from "@/app/types";
import AllServicesSearch from "@/components/AllServicesSearch/AllServicesSearch";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { Raleway } from "next/font/google";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["cyrillic"],
});

export default function AllServicesPage() {
  const t = useTranslations();
  const params = useParams();
  const currentLocale = params.locale as string;
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isFetching } = useQuery({
    queryKey: ["services", searchTerm],
    queryFn: () =>
      api.get("/directories/services-all/", {
        params: searchTerm ? { search: searchTerm } : {},
      }),
    select: (res) => res.data,
  });

  return (
    <div className="container">
      <div className="py-[44px] tablet:py-[66px] mobile:py-[32px]">
        <div className="container">
          <AllServicesSearch onSearch={setSearchTerm} />
        </div>
        <div className="flex flex-col gap-[15px] justify-center items-center pt-[64px]">
          <h2 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px]">
            Список всех услуг
          </h2>
          <p className="text-base text-[#404040] leading-6">
            Наша компания предоставляет полный спектр услуг в сфере клининга
          </p>
        </div>

        {isFetching && <p className="text-center py-4">Загрузка...</p>}

        {!isFetching && data?.results.length === 0 && (
          <p className="text-center py-8 text-lg text-gray-500">
            По вашему запросу ничего не найдено
          </p>
        )}

        <div className="grid grid-cols-6 gap-6 pt-10 tablet:grid-cols-3 mobile:grid-cols-2">
          {data?.results.map((service: AllServiceType) => {
            const name =
              service[`name_${currentLocale}` as keyof AllServiceType] ?? service.name_ky;

            return (
              <div
                key={service.id}
                onClick={() => {
                  if (service.category_id) {
                    Cookies.set("categoryId", String(service.category_id));
                    router.push("/company-list");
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
      </div>
    </div>
  )
}