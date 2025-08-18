"use client";
import { getCityes } from "@/app/[locale]/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { Locale, usePathname } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "../UI/icon/icon";

export default function AllServicesSearch({ onSearch }: { onSearch?: (value: string) => void }) {
  const t = useTranslations();
  const pathname = usePathname();
  const currentLocale = useLocale();

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();

  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const [searchValue, setSearchValue] = useState("");
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLDivElement | null>(null);

  // Запрос городов
  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: () => getCityes(),
    select: (data) => data.data,
  });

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

    if (
      subdomain &&
      locale === DEFAULT_LOCALE &&
      !newPath.startsWith(`/${DEFAULT_LOCALE}`)
    ) {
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
              <Image width={20} height={20} src={"/search_icon.svg"} alt={"search_icon"} />
            </button>
          </div>
        </div>
      </form>

      <div className="flex items-center gap-2">
        {/* City dropdown */}
        <div
          ref={cityRef}
          className="tablet:block relative cursor-pointer z-20 hidden w-8"
        >
          <button
            type="button"
            onClick={() => setCityIsOpen((v) => !v)}
            aria-expanded={cityIsOpen}
            className="rounded-full shadow px-[7px] py-[9px] w-8 h-8 flex items-center justify-center"
          >
            <Image
              width={19}
              height={14}
              src="/geo_icon.svg"
              alt="select city"
              className="w-[19px] h-[14px]"
            />
          </button>

          {cityIsOpen && (
            <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-12 left-[-75px] w-[150px] border shadow-md max-h-64 overflow-y-auto">
              {(cities?.data?.results ?? []).map((item: { id: number; name: string }) => (
                <li key={item.id} className="w-full">
                  <button
                    type="button"
                    onClick={() => {
                      setCity({ id: item.id, name: item.name });
                      setCityIsOpen(false);
                    }}
                    className={`px-3 py-2 w-full text-left hover:bg-[#F3F3F3] cursor-pointer rounded-[10px] ${city?.id === item.id ? "bg-[#F3F3F3]" : "bg-white"
                      }`}
                  >
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Language dropdown */}
        <li
          ref={languageRef}
          onClick={() => setLanguageOpen(!languageIsOpen)}
          className="tablet:block relative cursor-pointer z-20 hidden w-8"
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
                  className={`${currentLanguageLabel === languageMap[locale]
                    ? "bg-[#F3F3F3]"
                    : "bg-white"
                    } flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full rounded-[10px]`}
                >
                  <div className="px-3 py-3">
                    <Icon
                      width={22}
                      height={16}
                      icon={`/${locale}_language_icon.svg`}
                      className="min-w-[22px] min-h-[16px]"
                    />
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
