"use client";
import { api } from "@/app/axios";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useMemo } from "react";
import { FavoriteType } from "../../[slug]/types";
import CompanyCard from "../../cleaning-companies/components/CompanyCard/CompanyCard";
import { CompanyItemType } from "../../cleaning-companies/types";
import { getFavorites } from "../api/api";
import DescriptionForPages from "../components/descriptionForPages/DescriptionForPages";

export default function Favorites() {
  const t = useTranslations();
  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();

  const {
    data: favoritesData = [],
    isLoading: isLoadingFavorites,
  } = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    select: (data) => data.data.results,
  });

  const {
    data: companiesData,
    isLoading: isLoadingCompanies,
  } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      const res = await api.get("/companies/");
      return res.data.results as CompanyItemType[];
    },
  });

  const isLoading = isLoadingFavorites || isLoadingCompanies;

  const favoriteCompanies = useMemo(() => {
    const favoriteIds = favoritesData?.map((fav: FavoriteType) => fav.company) ?? [];
    return companiesData?.filter((company) =>
      favoriteIds.includes(company.id)
    ) ?? [];
  }, [favoritesData, companiesData]);

  if (isLoading) {
    return (
      <p className="text-gray-500 text-md text-center mt-[20px]">
        {t("Loading")}...
      </p>
    );
  }

  return (
    <>
      {isMobile && !isSidebarOpen && (
        <div className="bg-white flex items-center justify-between pt-3 px-3 tablet:border-b tablet:pb-3">
          <div className="flex items-center gap-[10px]">
            <div className="border-r pr-[10px]">
              <button
                className="items-center gap-2 p-2 text-gray-700 tablet:flex hidden"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Image src="/arrowBack.svg" width={24} height={24} alt="back" />
              </button>
            </div>
            <DescriptionForPages descriptionKey="favorites" />
          </div>
        </div>
      )}
      {!isMobile && (
        <div className="bg-white rounded-xl px-6 py-4 mt-6 tablet:mt-0">
          <DescriptionForPages descriptionKey="favorites" />
        </div>
      )}

      {favoriteCompanies.length === 0 ? (
        <div className="flex flex-col tablet:h-[600px] items-center justify-center my-6 p-6 tablet:m-0 bg-white rounded-xl tablet:pb-[80px]">
          <Image
            src="/empty_favorites.svg"
            width={160}
            height={160}
            alt="No favorites"
            className="mb-6"
          />
          <p className="text-gray-500 text-center text-base font-medium">
            {t("noFavorites")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 desktop:grid-cols-2 tablet:grid-cols-1 gap-6 my-6 p-6 tablet:m-0 tablet:rounded-none bg-white rounded-xl tablet:mb-[100px]">
          {favoriteCompanies.map((company) => (
            <CompanyCard
              key={company.id}
              id={company.id}
              name={company.name}
              logo={company.logo}
              background_photo={company.background_photo}
              services={company.services}
              slug={company.slug}
              certified_company={company.certified_company}
              favoritesData={favoritesData}
            />
          ))}
        </div>
      )}

    </>
  );
}
