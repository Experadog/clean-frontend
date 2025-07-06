"use client";
import { AllServiceType } from "@/app/types";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname } from "@/i18n/routing";
import { replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "../UI/icon/icon";

type Props = {
  allServices: AllServiceType[];
  onSearch?: (value: string) => void;
};

export default function MainSearch({ allServices, onSearch }: Props) {
  const [searchValue, setSearchValue] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState("");
  const t = useTranslations();

  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLDivElement>(null);

  const { resolvedLocale, languageMap, language, setLanguage } = useReservationContext();
  const [languageIsOpen, setLanguageOpen] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(searchValue), 3);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  const suggestions = useMemo(() => {
    if (!debouncedValue) return [];
    const lower = debouncedValue.toLowerCase();

    return allServices
      .filter((s) => {
        const rawName = s[`name_${resolvedLocale}` as keyof AllServiceType] || s.name_ky;
        const name = String(rawName ?? "");
        return name.toLowerCase().includes(lower);
      })
      .slice(0, 7);
  }, [debouncedValue, allServices, resolvedLocale]);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      inputRef.current &&
      e.target instanceof Node &&
      !inputRef.current.contains(e.target)
    ) {
      setShowOptions(false);
      setLanguageOpen(false);
    }
  }, []);

  useEffect(() => {
    setLanguage(languageMap[resolvedLocale] || "Кыр");
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside, languageMap, resolvedLocale, setLanguage]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowOptions(false);
    if (onSearch) onSearch(searchValue);
  };

  const changeLanguage = (locale: string) => {
    const languageLabel = languageMap[locale] || "Кыр";
    setLanguage(languageLabel);
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    const newPath = replaceLocaleInPath(pathname, locale);
    router.replace(newPath);
  };

  const highlightMatch = (text: string, keyword: string) => {
    const lowerText = text.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();
    const startIndex = lowerText.indexOf(lowerKeyword);

    if (startIndex === -1) return text;

    const before = text.slice(0, startIndex);
    const match = text.slice(startIndex, startIndex + keyword.length);
    const after = text.slice(startIndex + keyword.length);

    return (
      <>
        {before}
        <span className="font-semibold bg-[#E0EEFF]">{match}</span>
        {after}
      </>
    );
  };

  return (
    <div ref={inputRef} className="relative flex items-center justify-center gap-[10px] py-4">
      <form
        onSubmit={onSubmit}
        className="relative flex justify-center shadow-xl w-[444px] tablet:shadow rounded-[1000px] bg-white"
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
                  const rawName = item[`name_${resolvedLocale}` as keyof AllServiceType] ?? item.name_ky;
                  const name = String(rawName ?? "");

                  return (
                    <li
                      key={item.id}
                      onClick={() => {
                        const rawName = item[`name_${resolvedLocale}` as keyof AllServiceType] ?? item.name_ky;
                        const name = String(rawName ?? "");

                        setSearchValue(name);
                        setShowOptions(false);

                        const matchedCategoryId = item.category_id;

                        if (matchedCategoryId) {
                          Cookies.set("categoryId", JSON.stringify(matchedCategoryId));
                          router.push("/company-list");
                        } else {
                          alert("Категория не найдена для этой услуги.");
                        }

                        if (onSearch) onSearch(name);
                      }}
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
              className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300"
            >
              <Image width={20} height={20} src={"/search_icon.svg"} alt={"search_icon"} />
            </button>
          </div>
        </div>
      </form>

      {/* language dropdown */}
      <li
        onClick={() => setLanguageOpen(!languageIsOpen)}
        className="tablet:flex items-center relative cursor-pointer z-20 hidden w-14"
      >
        <Image width={24} height={24} src={"/global-line.svg"} alt={"lang"} />
        <p className="pl-2 text-base text-[#000000] w-full">{language}</p>
        {languageIsOpen && (
          <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-7 right-0 w-full border shadow-md">
            {["ky", "ru", "en"].map((locale) => (
              <li
                key={locale}
                onClick={() => changeLanguage(locale)}
                className={`${language === languageMap[locale] ? "bg-[#F3F3F3]" : "bg-white"
                  } flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full rounded-[10px]`}
              >
                <div className="px-3 py-3">
                  <Icon width={22} height={16} icon={`/${locale}_language_icon.svg`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </li>
    </div>
  );
}
