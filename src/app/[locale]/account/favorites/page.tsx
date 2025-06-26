"use client";
import { api } from "@/app/axios";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import CompanyCard from "../../company-list/components/CompanyCard/CompanyCard";
import { CompanyItemType } from "../../company-list/types";
import { getFavorites } from "../api/api";

export default function Favorites() {
  const t = useTranslations();
  const [companies, setCompanies] = useState<CompanyItemType[]>([]);
  const [favorites, setFavorites] = useState<{ id: number; company: number }[]>(
    []
  );
  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();

  const { data, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => getFavorites(),
    select: (data) => data.data.results,
  });

  useEffect(() => {
    if (data !== undefined) {
      setFavorites(data); // Устанавливаем данные, если они не undefined
    }
  }, [data]);

  // Получаем все компании
  useEffect(() => {
    api
      .get("/companies/")
      .then((res) => {
        setCompanies(res.data.results);
      })
      .catch(console.error);
  }, []);

  // Фильтруем компании, оставляя только избранные
  const favoriteIds = favorites.map((fav) => fav.company); // Достаём массив ID
  const favoriteCompanies = companies.filter((company) =>
    favoriteIds.includes(company.id)
  );

  if (isLoading)
    return (
      <p className="text-gray-500 text-md text-center mt-[20px]">{t("Loading")}...</p>
    );

  return (
    <>
      {isMobile && !isSidebarOpen && (
        <div className="bg-white flex items-center justify-between pt-3 px-3 mobile:border-b mobile:pb-3">
          <div className="flex items-center gap-[10px]">
            <div className="border-r pr-[10px]">
              <button
                className="items-center gap-2 p-2 text-gray-700 mobile:flex hidden"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Image src="/arrowBack.svg" width={24} height={24} alt="ss" />
              </button>
            </div>
            <div>
              <p className="text-base font-semibold text-[#39434F]">
                {t("favorites")}
              </p>
            </div>
          </div>
        </div>
      )}
      {!isMobile && (
        <div className="bg-white rounded-xl px-6 py-4 mt-6 tablet:mt-0">
          <p className="font-medium text-base">{t("companies")}</p>
        </div>
      )}

      <div className="grid grid-cols-3 desktop:grid-cols-2 mobile:grid-cols-1 gap-6 my-6 p-6 mobile:m-0 mobile:rounded-none bg-white rounded-xl mobile:mb-[100px]">
        {favoriteCompanies?.map((company) => (
          <CompanyCard
            key={company.id}
            id={company.id}
            name={company.name}
            logo={company.logo}
            background_photo={company.background_photo}
            services={company.services}
            slug={company.slug}
            certified_company={company.certified_company}
            is_favorite={company.is_favorite}
            favoritesData={favorites}
          />
        ))}
      </div>
    </>
  );
}
