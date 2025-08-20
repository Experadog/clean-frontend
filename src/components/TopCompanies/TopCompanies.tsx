"use client";
import { FavoriteType } from "@/app/[locale]/[slug]/types";
import { CompanyItemType } from "@/app/[locale]/cleaning-companies/types";
import { api } from "@/app/axios";
import { useReservationContext } from "@/Context/ReservationContext";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import Icon from "../UI/icon/icon";
import TopCompanyCard from "./TopCompanyCard";

declare global {
  interface Window {
    requestIdleCallback: (callback: IdleRequestCallback, options?: IdleRequestOptions) => IdleRequestId;
    cancelIdleCallback: (id: IdleRequestId) => void;
  }
}

type IdleRequestId = number;
type Locale = "ru" | "ky" | "en";
const normalizeLocale = (l: string): Locale => (l.toLowerCase().split("-")[0] as Locale);

type TopCompaniesProps = {
  allCompanies: CompanyItemType[];
  initialCompanies: CompanyItemType[];
  /** id стартового города (из cookie на сервере) */
  initialCityId: number | null;
  /** локализованные имена стартового города, собранные на сервере */
  selectedCityNames?: { ru: string; ky: string; en: string };
  /** имя для первого SSR-показа (любой валидный вариант) */
  initialCityName: string | null;
};

export default function TopCompanies({
  allCompanies,
  initialCompanies,
  initialCityId,
  selectedCityNames,
  initialCityName,
}: TopCompaniesProps) {
  const t = useTranslations();
  const router = useRouter();
  const { city } = useReservationContext();
  const currentLocale = normalizeLocale(useLocale());

  const [visible, setVisible] = useState<CompanyItemType[]>(initialCompanies);
  const [enableFavQuery, setEnableFavQuery] = useState(false);

  // Ленивая активация запроса избранного
  useEffect(() => {
    const idle =
      "requestIdleCallback" in window
        ? (window as Window).requestIdleCallback
        : (cb: () => void) => setTimeout(cb, 800);

    const id: IdleRequestId | ReturnType<typeof setTimeout> = idle(() =>
      setEnableFavQuery(true)
    );

    return () => {
      if ("cancelIdleCallback" in window) {
        (window as Window).cancelIdleCallback(id as IdleRequestId);
      } else {
        clearTimeout(id as ReturnType<typeof setTimeout>);
      }
    };
  }, []);

  // Фильтрация по ID города (чтобы переводы не влияли)
  useEffect(() => {
    const clientCityId = city?.id ?? null;

    if (clientCityId && clientCityId !== initialCityId) {
      setVisible(allCompanies.filter((c) => c?.city?.id === clientCityId));
      return;
    }
    if (clientCityId && clientCityId === initialCityId) {
      setVisible(initialCompanies);
      return;
    }
    // города нет в контексте — оставляем SSR-снимок
    if (!clientCityId) {
      setVisible(initialCompanies);
    }
  }, [city?.id, initialCityId, allCompanies, initialCompanies]);

  // Токен и избранное
  const token = typeof window !== "undefined" ? Cookies.get("access") : null;
  const isAuthenticated = Boolean(token);

  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!token) return [];
      try {
        const response = await api.get("/favorites/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        return response.data.results;
      } catch {
        return [];
      }
    },
    enabled: enableFavQuery && isAuthenticated,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const handleNavigate = () => {
    router.push(`/cleaning-companies`);
  };

  const cards = useMemo(() => visible, [visible]);

  // Локализованное имя города для заголовка:
  // - если в контексте выбран другой город, доверяем city.name (оно уже локализовано при выборе)
  // - если стартовый город, берём имя из selectedCityNames[locale] (SSR-список)
  const displayCityName =
    city?.id && city.id !== initialCityId
      ? (city.name ?? t("defaultCity"))
      : selectedCityNames?.[currentLocale] ??
      initialCityName ??
      t("defaultCity");

  return (
    <div className="container tablet:px-[1rem] mobile:[1rem]">
      <div className="item-center flex justify-center mt-[124px] mobile:mt-12">
        <h2 className="text-[32px] font-medium text-black-100 text-center mobile:text-2xl">
          {t("mainPageTitle1", { city: displayCityName })}
        </h2>
      </div>

      {/* desktop */}
      <div className="mt-8 flex flex-wrap justify-center gap-4 mobile:hidden">
        {cards.map((company, idx) => {
          const isCompanyFavorite = favoritesData.some((fav) => fav.company === company.id);
          return (
            <TopCompanyCard
              key={company.id}
              id={company.id}
              name={company.name}
              logo={company.logo}
              background_photo={company.background_photo}
              services={company.services}
              slug={company.slug}
              certified_company={company.certified_company}
              is_favorite={isCompanyFavorite}
              favoritesData={favoritesData}
              priorityBg={idx < 4}
            />
          );
        })}
      </div>

      {/* mobile */}
      <div className="mt-14 flex-row justify-center flex-wrap gap-5 mobile:flex hidden">
        {cards.map((company) => {
          const isCompanyFavorite = favoritesData.some((fav) => fav.company === company.id);
          return (
            <TopCompanyCard
              key={company.id}
              id={company.id}
              name={company.name}
              logo={company.logo}
              background_photo={company.background_photo}
              services={company.services}
              slug={company.slug}
              certified_company={company.certified_company}
              is_favorite={isCompanyFavorite}
              favoritesData={favoritesData}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-center">
        <button
          onClick={handleNavigate}
          className="border hidden w-[65%] mt-5 mb-8 mobile:flex justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300 whitespace-nowrap tablet:h-12"
        >
          <p className="text-lg tablet:text-base leading-6">{t("seeAll")}</p>
          <Icon icon={"/arrow_right.svg"} width={24} height={24} className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}