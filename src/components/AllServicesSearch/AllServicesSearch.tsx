"use client";
import { getCityes } from "@/app/[locale]/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { Locale, usePathname } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "../UI/icon/icon";

type CityDto = {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
};
type CitiesResponse = { results?: CityDto[] };

type CoreLocale = "ru" | "ky" | "en";
const normalizeLocale = (l: string): CoreLocale =>
  (l.toLowerCase().split("-")[0] as CoreLocale);

const cityLabel = (c: CityDto, locale: CoreLocale): string => {
  const byLocale =
    (locale === "ru" && c.name_ru) ||
    (locale === "ky" && c.name_ky) ||
    (locale === "en" && c.name_en);
  return (byLocale || c.name_ru || c.name_ky || c.name_en || c.name || "").trim();
};

export default function AllServicesSearch({ onSearch }: { onSearch?: (value: string) => void }) {
  const t = useTranslations();
  const pathname = usePathname();
  const currentLocale = normalizeLocale(useLocale());

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();
  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const [searchValue, setSearchValue] = useState("");
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLDivElement | null>(null);

  // ⚠️ УНИКАЛЬНЫЙ ключ + сразу возвращаем массив
  const {
    data: citiesList = [],
    isLoading: citiesLoading,
    isError: citiesError,
  } = useQuery<CityDto[], Error>({
    queryKey: ["cities", "mobile"],
    queryFn: async () => {
      const res = await getCityes(); // AxiosResponse<CitiesResponse>
      const payload = res?.data as CitiesResponse;
      return Array.isArray(payload.results) ? payload.results : [];
    },
    staleTime: 5 * 60 * 1000,
  });

  // лог, как просил
  useEffect(() => {
    if (cityIsOpen) {
      console.log("[AllServicesSearch] citiesList:", citiesList);
    }
  }, [cityIsOpen, citiesList]);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    const target = e.target as Node;
    if (languageRef.current && !languageRef.current.contains(target)) {
      setLanguageOpen(false);
    }
    if (cityRef.current && !cityRef.current.contains(target)) {
      setCityIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  const changeLanguage = (locale: string) => {
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    let newPath = replaceLocaleInPath(pathname, locale as Locale);
    const host = window.location.hostname;
    const isLocalhost = host.includes("localhost");
    const subdomain = isLocalhost
      ? host.match(/^([^.]+)\.localhost$/)?.[1] ?? null
      : host.split(".").length > 2
        ? host.split(".")[0]
        : null;
    if (subdomain && locale === DEFAULT_LOCALE && !newPath.startsWith(`/${DEFAULT_LOCALE}`)) {
      newPath = `/${DEFAULT_LOCALE}${newPath}`;
    }
    if (newPath === pathname) {
      window.location.reload();
      return;
    }
    window.location.href = newPath;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchValue);
  };

  return (
    <div className="relative flex items-center justify-center gap-[10px] py-4">
      <form onSubmit={onSubmit} className="flex justify-center shadow-xl w-[444px] tablet:shadow rounded-[1000px] ">
        <div className="flex justify-between py-2 w-full">
          <div className="flex flex-col w-full justify-center px-4">
            <input
              className="text-sm w-full focus:outline-none"
              placeholder={t("search")}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <div className="flex justify-end px-4">
            <button type="submit" className="w-12 h-12 tablet:w-8 tablet:h-8 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300">
              <Image
                width={20}
                height={20}
                src={"/search_icon.svg"}
                alt={"search_icon"}
                className="w-5 h-5"
              />
            </button>
          </div>
        </div>
      </form>

      <div className="flex items-center gap-2">
        {/* City dropdown — mobile only */}
        <div ref={cityRef} className="hidden tablet:block relative cursor-pointer z-20 w-8">
          <button
            type="button"
            onClick={() => setCityIsOpen((v) => !v)}
            aria-expanded={cityIsOpen}
            className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center"
          >
            <Image width={19} height={14} src="/geo_icon.svg" alt="select city" className="w-[19px] h-[14px]" />
          </button>

          {cityIsOpen && (
            <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-12 left-[-75px] w-[170px] border shadow-md max-h-64 overflow-y-auto">
              {citiesLoading ? (
                <li className="w-full px-3 py-2 text-sm text-[#6B6B6B]">Loading…</li>
              ) : citiesError ? (
                <li className="w-full px-3 py-2 text-sm text-red-600">Failed to load</li>
              ) : citiesList.length === 0 ? (
                <li className="w-full px-3 py-2 text-sm text-[#6B6B6B]">{t("notFound")}</li>
              ) : (
                citiesList.map((item) => {
                  const label = cityLabel(item, currentLocale);
                  const active = city?.id === item.id;
                  return (
                    <li key={item.id} className="w-full">
                      <button
                        type="button"
                        onClick={() => {
                          const localized = cityLabel(item, currentLocale);
                          setCity({ id: item.id, name: localized });
                          Cookies.set("selected_city", JSON.stringify({ id: item.id, name: localized }), {
                            path: "/",
                            expires: 365,
                          });
                          setCityIsOpen(false);
                        }}
                        className={`px-3 py-2 w-full text-left hover:bg-[#F3F3F3] cursor-pointer rounded-[10px] ${active ? "bg-[#F3F3F3] font-medium" : "bg-white"}`}
                        title={label}
                      >
                        {label}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          )}
        </div>

        {/* Language dropdown — mobile only */}
        <li
          ref={languageRef}
          onClick={() => setLanguageOpen(!languageIsOpen)}
          className="hidden tablet:block relative cursor-pointer z-20 w-8"
        >
          <div className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center">
            <Image width={19} height={14} src={`/${currentLocale}_language_icon.svg`} alt="lang" className="min-w-[19px] min-h-[14px]" />
          </div>
          {languageIsOpen && (
            <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-10 left-[-7px] w-[46px] border shadow-md">
              {["ky", "ru", "en"].map((locale) => (
                <li
                  key={locale}
                  onClick={() => changeLanguage(locale)}
                  className={`${currentLanguageLabel === languageMap[locale] ? "bg-[#F3F3F3]" : "bg-white"} flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full rounded-[10px]`}
                >
                  <div className="px-3 py-3">
                    <Icon width={22} height={16} icon={`/${locale}_language_icon.svg`} className="min-w-[22px] min-h-[16px]" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </li>
      </div>
    </div>
  );
}