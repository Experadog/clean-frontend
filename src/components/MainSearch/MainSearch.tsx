"use client";
import { getCityes } from "@/app/[locale]/account/api/api";
import { AllServiceType } from "@/app/types";
import { useReservationContext } from "@/Context/ReservationContext";
import { Locale, usePathname } from "@/i18n/routing";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "../UI/icon/icon";

type Props = {
  allServices: AllServiceType[];
  onSearch?: (value: string) => void;
};

// --- типы городов и util для локализации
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
// --- /типы и util

export default function MainSearch({ allServices, onSearch }: Props) {
  const rawLocale = useLocale();
  const currentLocale = normalizeLocale(rawLocale);

  const [searchValue, setSearchValue] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState("");
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);

  const { resolvedLocale, languageMap, city, setCity } = useReservationContext();
  const currentLanguageLabel = languageMap[resolvedLocale] || "Кыр";

  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement | null>(null);
  const languageRef = useRef<HTMLDivElement | null>(null);

  const citiesQuery = useQuery<CityDto[] | CitiesResponse, Error, CityDto[]>({
    queryKey: ["cities", "main-search"],
    queryFn: async () => (await getCityes()).data as CityDto[] | CitiesResponse,
    select: (data) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.results)) return data.results;
      return [];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (cityIsOpen) citiesQuery.refetch();
  }, [cityIsOpen, citiesQuery]);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(searchValue), 200);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  const suggestions = useMemo(() => {
    const lower = debouncedValue.toLowerCase();
    return debouncedValue
      ? allServices
        .filter((s) => {
          const name =
            String(s[`name_${resolvedLocale}` as keyof AllServiceType]) || "";
          return name.toLowerCase().includes(lower);
        })
        .slice(0, 7)
      : [];
  }, [debouncedValue, allServices, resolvedLocale]);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    const target = e.target as Node;

    if (inputRef.current && !inputRef.current.contains(target)) {
      setShowOptions(false);
    }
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

  const navigateToCompanyList = () => {
    const protocol = window.location.protocol;
    const host = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : "";
    const isLocalhost = host.includes("localhost");
    const hasSubdomain = isLocalhost
      ? host.split(".").length > 1
      : host.split(".").length > 2;
    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";
    const localeFromCookie = Cookies.get("NEXT_LOCALE");
    const lang = localeFromCookie || resolvedLocale || "ky";
    const fullPath = `/${lang}/cleaning-companies`;

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}${fullPath}`;
    } else {
      router.push(fullPath);
    }
  };

  const highlightMatch = (text: string, keyword: string) => {
    const lowerText = text.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();
    const index = lowerText.indexOf(lowerKeyword);
    if (index === -1) return text;

    return (
      <>
        {text.slice(0, index)}
        <span className="font-semibold bg-[#E0EEFF]">
          {text.slice(index, index + keyword.length)}
        </span>
        {text.slice(index + keyword.length)}
      </>
    );
  };

  const handleSuggestionClick = (name: string, categoryId: number | null) => {
    setSearchValue(name);
    setShowOptions(false);
    if (categoryId) {
      Cookies.set("categoryId", JSON.stringify(categoryId));
      navigateToCompanyList();
    } else {
      alert("Категория не найдена для этой услуги.");
    }
    if (onSearch) onSearch(name);
  };

  return (
    <div
      ref={inputRef}
      className="relative flex items-center justify-center gap-[10px] py-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShowOptions(false);
          if (onSearch) onSearch(searchValue);
        }}
        className="relative flex justify-center shadow-xl w-[444px] tablet:w-full tablet:shadow rounded-[1000px] bg-white"
      >
        <div className="flex justify-between py-2 w-full">
          <div className="flex flex-col w-full justify-center px-4 relative">
            <input
              className="text-sm w-full focus:outline-none"
              placeholder={t("search")}
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowOptions(true);
              }}
            />
            {showOptions && suggestions.length > 0 && (
              <ul className="absolute w-full top-[68px] left-[10%] bg-white border rounded-xl max-h-64 overflow-y-auto shadow-lg z-20">
                {suggestions.map((item) => {
                  const rawName =
                    item[`name_${resolvedLocale}` as keyof AllServiceType] ??
                    item.name_ky;
                  const name = String(rawName ?? "");
                  return (
                    <li
                      key={item.id}
                      onClick={() =>
                        handleSuggestionClick(name, item.category_id)
                      }
                      className="px-4 py-2 hover:bg-[#E0EEFF] cursor-pointer text-sm text-[#000000]"
                    >
                      {highlightMatch(name, debouncedValue)}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="flex justify-end px-4">
            <button
              type="submit"
              className="w-12 h-12 tablet:w-8 tablet:h-8 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300"
            >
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
              {citiesQuery.isLoading ? (
                <li className="px-3 py-2 text-sm text-[#6B6B6B] w-full">Loading…</li>
              ) : citiesQuery.isError ? (
                <li className="px-3 py-2 text-sm text-red-600 w-full">Failed to load</li>
              ) : (citiesQuery.data ?? []).map((item: CityDto) => {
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
                          path: "/", expires: 365,
                        });
                        setCityIsOpen(false);
                      }}
                      className={`px-3 py-2 w-full text-left hover:bg-[#F3F3F3] cursor-pointer rounded-[10px] ${active ? "bg-[#F3F3F3]" : "bg-white"}`}
                      title={label}
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Language dropdown — mobile only */}
        <div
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
        </div>
      </div>
    </div>
  );
}