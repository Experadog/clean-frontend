"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import { usePathname } from "@/i18n/routing";
import { replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "../UI/icon/icon";
import SearchCompanyModalForm from "./SearchCompanyModalForm";
export default function SearchCompanyForm() {
  const [isVisible, setIsVisible] = useState(false);

  const onSearchCleaningCompany = (e: { preventDefault: () => void }) => {
    e.preventDefault();
  };
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const languageRef = useRef<HTMLLIElement | null>(null);
  const { resolvedLocale, languageMap, language, setLanguage } = useReservationContext();
  const [languageIsOpen, setLanguageOpen] = useState(false);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      languageRef.current &&
      e.target instanceof Node &&
      !languageRef.current.contains(e.target)
    ) {
      setLanguageOpen(false);
    }
  }, []);

  const changeLanguage = (locale: string) => {
    const languageLabel = languageMap[locale] || "Рус";
    setLanguage(languageLabel);
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    const newPath = replaceLocaleInPath(pathname, locale);
    router.replace(newPath);
  };

  useEffect(() => {
    setLanguage(languageMap[resolvedLocale] || "Рус");
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside, languageMap, resolvedLocale, setLanguage]);

  return (
    <div className="flex items-center justify-center gap-[10px] py-4">
      <form
        onSubmit={onSearchCleaningCompany}
        className="flex justify-center shadow-xl w-[444px] tablet:shadow rounded-[1000px] "
      >
        <div className="flex justify-between py-2 w-full">
          <div className="flex flex-col w-full justify-center tablet:justify-center px-4">
            <input
              className="text-sm w-full focus:outline-none"
              placeholder={t('search')}
            />
          </div>
          <div className="flex justify-end tablet:justify-center px-4 mobile:px-2">
            <button className=" w-12 h-12 mobile:w-8 mobile:h-8 bg-blue-100 mobile:bg-sky rounded-full flex items-center justify-center hover:bg-blue-300 transition duration-300">
              <Image
                width={20}
                height={20}
                className="flex m-0 p-0 w-5 h-5"
                src={"/search_icon.svg"}
                alt={"search_icon"}
              />
            </button>
          </div>
        </div>
      </form>
      <li
        ref={languageRef}
        onClick={() => setLanguageOpen(!languageIsOpen)}
        className="tablet:flex items-center relative cursor-pointer z-20 hidden w-14"
      >
        <Image
          width={24}
          height={24}
          src={"/global-line.svg"}
          alt={"lang"}
          className="min-w-6 min-h-6"
        />
        <p className="pl-2 text-base text-[#000000] w-full">{language}</p>
        {languageIsOpen ? (
          <ul className="flex items-center flex-col bg-white absolute rounded-[10px] top-7 right-0 w-full border shadow-md">
            <li
              onClick={() => changeLanguage("ru")}
              className={`${language === "Рус" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                } rounded-[10px] flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full`}
            >
              <div className="px-3 py-3">
                <Icon
                  width={22}
                  height={16}
                  icon="/russian_language_icon.svg"
                />
              </div>
            </li>

            <li
              onClick={() => changeLanguage("en")}
              className={`${language === "Eng" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                } rounded-[10px] flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full`}
            >
              <div className="px-3 py-3">
                <Icon
                  width={22}
                  height={16}
                  icon="/english_language_icon.svg"
                />
              </div>
            </li>

            <li
              onClick={() => changeLanguage("ky")}
              className={`${language === "Кыр" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                } rounded-[10px] flex items-center justify-center hover:bg-[#F3F3F3] cursor-pointer w-full`}
            >
              <div className="px-3 py-3">
                <Icon
                  width={22}
                  height={16}
                  icon="/kyrgyz_language_icon.svg"
                />
              </div>
            </li>
          </ul>
        ) : null}
      </li>
      <SearchCompanyModalForm
        isVisible={isVisible}
        setIsVisible={setIsVisible}
      />
    </div>
  );
}
