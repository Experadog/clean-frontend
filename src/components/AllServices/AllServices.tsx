"use client";

import { api } from "@/app/axios";
import type { AllServiceType } from "@/app/types";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { Raleway } from "next/font/google";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import Icon from "../UI/icon/icon";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["cyrillic"],
});

type Locale = "ru" | "ky" | "en";

type CityNamePack = {
  slug?: string | null;
  name?: string | null;
  name_ru?: string | null;
  name_ky?: string | null;
  name_en?: string | null;
};

const toLocale = (v?: string): Locale => (v === "ru" || v === "en" || v === "ky" ? v : "ky");

type NameKeys = keyof Pick<AllServiceType, "name_ru" | "name_ky" | "name_en">;
const NAME_KEY_BY_LOCALE: Record<Locale, NameKeys> = {
  ru: "name_ru",
  ky: "name_ky",
  en: "name_en",
};

const toSlug = (s: string) =>
  s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

function citySlugFromCookie(
  currentLocale: Locale,
  fallback?: CityNamePack
): string {
  try {
    const raw = Cookies.get("selected_city");
    if (raw) {
      const parsed = JSON.parse(raw) as CityNamePack;
      if (parsed.slug) return toSlug(parsed.slug);
      const localized =
        (currentLocale === "ru" && (parsed.name_ru ?? parsed.name)) ||
        (currentLocale === "ky" && (parsed.name_ky ?? parsed.name)) ||
        (currentLocale === "en" && (parsed.name_en ?? parsed.name)) ||
        null;
      if (localized) return toSlug(localized);
      const any = parsed.name_ru || parsed.name_ky || parsed.name_en || parsed.name;
      if (any) return toSlug(any);
    }
  } catch { }

  if (fallback?.slug) return toSlug(fallback.slug);
  const fallbackLoc =
    (currentLocale === "ru" && (fallback?.name_ru ?? fallback?.name)) ||
    (currentLocale === "ky" && (fallback?.name_ky ?? fallback?.name)) ||
    (currentLocale === "en" && (fallback?.name_en ?? fallback?.name)) ||
    null;
  if (fallbackLoc) return toSlug(fallbackLoc);
  const any = fallback?.name_ru || fallback?.name_ky || fallback?.name_en || fallback?.name;
  if (any) return toSlug(any);
  return "bishkek";
}

export default function AllServices() {
  const t = useTranslations();
  const params = useParams();
  const currentLocale = toLocale(params?.locale as string | undefined);
  const router = useRouter();

  const { data: services = [] } = useQuery<{ results: AllServiceType[] }, Error, AllServiceType[]>({
    queryKey: ["services-all"],
    queryFn: async () => {
      const res = await api.get<{ results: AllServiceType[] }>("/directories/services-all/");
      return res.data;
    },
    select: (d) => (Array.isArray(d.results) ? d.results : []),
    staleTime: 30_000,
  });

  const getServiceName = useMemo(() => {
    return (s: AllServiceType): string => {
      switch (currentLocale) {
        case "ru":
          return s.name_ru ?? s.name_ky ?? s.name_en ?? "";
        case "ky":
          return s.name_ky ?? s.name_ru ?? s.name_en ?? "";
        default:
          return s.name_en ?? s.name_ru ?? s.name_ky ?? "";
      }
    };
  }, [currentLocale]);

  const handleNavigateAll = () => {
    router.push(`/all-cleaning-services`);
  };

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

          <button
            onClick={handleNavigateAll}
            className="border flex mobile:hidden justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300"
          >
            <p className="text-lg text-[#1D1F1E]">{t("seeAll")}</p>
            <Icon icon="/arrow_right.svg" width={24} height={24} className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-6 gap-6 pt-10 tablet:grid-cols-3 mobile:grid-cols-2">
          {services.map((service) => {
            const nameKey = NAME_KEY_BY_LOCALE[currentLocale];
            const localizedName =
              service[nameKey] ?? service.name_ru ?? service.name_ky ?? service.name_en ?? "";

            return (
              <div
                key={service.id}
                onClick={() => {
                  Cookies.set("pref_service_id", String(service.id), { path: "/", expires: 1 / 24 });
                  const sSlug = service.slug || toSlug(getServiceName(service));
                  Cookies.set("pref_service_slug", sSlug, { path: "/", expires: 1 / 24 });

                  const citySlug = citySlugFromCookie(currentLocale, {
                    slug: null,
                    name: null,
                    name_ru: undefined,
                    name_ky: undefined,
                    name_en: undefined
                  });
                  const seg = `/${sSlug}-v-gorode-${citySlug}`;

                  const host = window.location.hostname;
                  const isLocalhost = host.includes("localhost");
                  const hasSubdomain = isLocalhost ? host.split(".").length > 1 : host.split(".").length > 2;

                  if (hasSubdomain) {
                    const protocol = window.location.protocol;
                    const port = window.location.port ? `:${window.location.port}` : "";
                    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";
                    document.cookie = `NEXT_LOCALE=${currentLocale}; path=/; max-age=${60 * 60 * 24 * 365}`;
                    window.location.href = `${protocol}//${baseDomain}/${currentLocale}/all-cleaning-services${seg}`;
                  } else {
                    router.push(`/all-cleaning-services${seg}`, { scroll: true });
                  }
                }}
                className={`flex flex-col gap-2 py-2 px-3 border border-[#EAEAEA] bg-[#F8FBFE] items-center justify-between rounded-xl transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer ${raleway.variable}`}
              >
                <Image
                  src={service.icon || "/defaultServiceIcon.svg"}
                  alt="icon"
                  width={56}
                  height={56}
                  className="p-1 h-[56px] w-[56px]"
                  unoptimized
                  loading="lazy"
                />
                <h4 className="text-base text-center text-[#404040] font-semibold">
                  {localizedName}
                </h4>
                <span className="flex justify-between text-[#7B7B7B]">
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
          <button
            onClick={handleNavigateAll}
            className="border hidden w-[65%] mt-5 mb-8 mobile:flex justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300 whitespace-nowrap tablet:h-12"
          >
            <p className="text-lg tablet:text-base leading-6">{t("seeAll")}</p>
            <Icon icon="/arrow_right.svg" width={24} height={24} className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}