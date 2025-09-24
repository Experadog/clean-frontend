"use client";

import { getCityes } from "@/app/[locale]/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RefObject, useMemo } from "react";
import Icon from "../UI/icon/icon";

type Locale = "ru" | "ky" | "en";
const normalizeLocale = (l: string): Locale =>
  (l.toLowerCase().split("-")[0] as Locale);

interface IProps {
  cityIsOpen: boolean;
  setCityIsOpen: (value: boolean) => void;
  cityRef: RefObject<HTMLLIElement>;
}

export interface CityItem {
  id: number;
  name?: string;
  name_ru?: string;
  name_ky?: string;
  name_en?: string;
  slug?: string;
}

export const Cities = ({ cityIsOpen, setCityIsOpen, cityRef }: IProps) => {
  const t = useTranslations();
  const currentLocale = normalizeLocale(useLocale());
  const { city, setCity } = useReservationContext();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["cities"],
    queryFn: () => getCityes(),
    select: (resp) => resp.data,
    staleTime: 300_000,
  });

  const cities: CityItem[] = data?.results ?? [];

  const label = (c: CityItem): string => {
    const byLocale =
      (currentLocale === "ru" && c.name_ru) ||
      (currentLocale === "ky" && c.name_ky) ||
      (currentLocale === "en" && c.name_en);
    return (byLocale || c.name_ru || c.name_ky || c.name_en || c.name || "").trim();
  };

  const currentCityName = useMemo(() => {
    if (city?.id) {
      const match = cities.find((c) => c.id === city.id);
      if (match) return label(match);
    }
    return city?.name || t("defaultCity");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id, city?.name, cities, currentLocale]);

  const handlePick = (item: CityItem) => {
    const localized = label(item);
    setCity({ id: item.id, name: localized, slug: item.slug || localized });

    Cookies.set(
      "selected_city",
      JSON.stringify({
        id: item.id,
        name_ru: item.name_ru,
        name_ky: item.name_ky,
        name_en: item.name_en,
        name: item.name,
        slug: item.slug || localized,
      }),
      { expires: 365, path: "/" }
    );

    const params = new URLSearchParams(search?.toString());
    params.set("city", item.slug || String(item.id));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });

    setCityIsOpen(false);
  };

  return (
    <li ref={cityRef} className="relative px-2 flex-1 basis-6">
      <button
        type="button"
        onClick={() => setCityIsOpen(!cityIsOpen)}
        className="w-[140px] px-2 py-1 text-sm text-[#000] bg-white cursor-pointer flex gap-2 items-center"
        aria-haspopup="listbox"
        aria-expanded={cityIsOpen}
      >
        <span className="text-base truncate">{currentCityName}</span>
        <Icon icon="/bottom_icon.svg" width={10} height={6} />
      </button>

      {cityIsOpen && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1 max-h-[280px] w-[220px] overflow-y-auto border rounded-[10px] bg-white shadow-md"
        >
          {isLoading && (
            <li className="px-[11px] py-3 text-sm text-[#6B6B6B]">Loading…</li>
          )}
          {isError && !isLoading && (
            <li className="px-[11px] py-3 text-sm text-red-600">
              {"Ошибка загрузки"}
            </li>
          )}
          {!isLoading && !isError && cities.length === 0 && (
            <li className="px-[11px] py-3 text-sm text-[#6B6B6B]">
              {"ничего не найдено"}
            </li>
          )}

          {!isLoading &&
            !isError &&
            cities.map((item) => {
              const text = label(item);
              const active = city?.id === item.id;
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={active}
                  onClick={() => handlePick(item)}
                  className={`px-[11px] py-3 hover:bg-[#F3F3F3] text-[#2C2C2C] cursor-pointer text-sm rounded-[10px] whitespace-nowrap
                    ${active ? "bg-[#F3F3F3] font-medium" : ""}`}
                  title={text}
                >
                  {text}
                </li>
              );
            })}
        </ul>
      )}
    </li>
  );
};