"use client";
import { api } from "@/app/axios";
import { AllServiceType } from "@/app/types";
import AllServicesSearch from "@/components/AllServicesSearch/AllServicesSearch";
import Footer from "@/components/Footer/Footer";
import { useReservationContext } from "@/Context/ReservationContext";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { Raleway } from "next/font/google";
import Head from "next/head";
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
  const { city } = useReservationContext();

  const { data, isFetching } = useQuery({
    queryKey: ["services", searchTerm],
    queryFn: () =>
      api.get("/directories/services-all/", {
        params: searchTerm ? { search: searchTerm } : {},
      }),
    select: (res) => res.data,
  });

  const cityName = city?.name || t("defaultCity");
  const pageTitle = t("allServicesPageTitle", { city: cityName })
  const pageDescription = t("allServicesPageDescription", { city: cityName })
  const seoBlock = t.rich("allServicesPageSEOTextHtml", {
    city: cityName,
    p: (chunks) => <p>{chunks}</p>,
    strong: (chunks) => <strong>{chunks}</strong>,
  });

  const seoBlockPlain = t("allServicesPageSEOTextPlain", { city: cityName });


  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta
          property="og:description"
          content={`${pageDescription} ${seoBlockPlain}`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={currentLocale} />
        <meta name="robots" content="index, follow" />
      </Head>

      <div className="container">
        <div className="py-9 tablet:py-5">
          <div>
            <AllServicesSearch onSearch={setSearchTerm} />
          </div>
          <div className="flex flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
            <h2 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
              {pageTitle}
            </h2>
            <p className="text-base text-[#404040] leading-6 text-center">
              {pageDescription}
            </p>
          </div>

          {isFetching && <p className="text-center py-4">{t("Loading")}...</p>}

          {!isFetching && data?.results.length === 0 && (
            <p className="text-center py-8 text-lg text-gray-500">
              {t("nothingFoundMatchingYourRequest")}
            </p>
          )}

          <div className="grid grid-cols-6 gap-6 pt-10 tablet:pt-5 tablet:grid-cols-3 mobile:grid-cols-2">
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
                  <span className={`flex justify-between text - [#7B7B7B] ${raleway.variable} `}>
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
        <div className="flex flex-col gap-2">
          {seoBlock}
        </div>
      </div>
      <Footer />
    </>
  )
}