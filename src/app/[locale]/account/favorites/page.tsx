"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { deleteFavorites, getFavorites } from "../api/api";
import { CompanyItemType } from "../../company-list/types";
import { api } from "@/app/axios";
import Icon from "@/components/UI/icon/icon";
import Image from "next/image";
import { useTranslations } from "next-intl";

export default function Favorites() {
  const t = useTranslations();
  const [companies, setCompanies] = useState<CompanyItemType[]>([]);
  const [favorites, setFavorites] = useState<{ id: number; company: number }[]>(
    []
  );
  const [stars] = useState([1, 2, 3, 4, 5]);

  const { data, isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => getFavorites(),
    select: (data) => data.data.results,
  });

  console.log("query запрос", data);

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

  const removeFromFavorites = useMutation({
    mutationFn: async (companyId: number) => {
      // Ищем объект избранного, чтобы получить его `id`
      const favorite = favorites.find((fav) => fav.company === companyId);
      console.log(favorite);
      if (!favorite) return;

      await deleteFavorites(favorite.id); // Удаляем по ID избранного
    },
    onSuccess: (data, companyId) => {
      // Удаляем компанию из локального состояния
      setFavorites((prev) => prev.filter((fav) => fav.company !== companyId));
    },
    onError: (error) => {
      console.error("Ошибка удаления из избранного:", error);
    },
  });

  const onNavigate = (slug: string, id: number) => {
    const isLocalhost = window.location.hostname === "localhost";
    const protocol = window.location.protocol;
    const subdomain = isLocalhost
      ? `${slug}.localhost:3000`
      : `${slug}.front.clean.kg`;

    localStorage.setItem("companyId", JSON.stringify(id));
    window.location.href = `${protocol}//${subdomain}`;
  };

  if (isLoading)
    return (
      <p className="text-gray-500 text-md text-center mt-[20px]">Загрузка...</p>
    );

  return (
    <div className="grid grid-cols-3 desktop:grid-cols-2 mobile:grid-cols-1 items-center gap-6 my-6 p-6 bg-white rounded-xl">
      {favoriteCompanies.map((company) => (
        <div
          className="min-h-[350px] bg-[#FFFFFF] relative tablet:h[350px] mobile:h-[350px] table:self-center border border-[#ECECEC] flex w-full flex-col gap-[50px] rounded-2xl bg-white hover:cursor-pointer transform transition-transform duration-300 hover:scale-105 group"
          key={company.id}
        >
          <div
            className="flex border justify-center items-center bg-[length:100%_100%] rounded-xl h-[102px] tablet:h-[108px] mobile:h-[108px] bg-center bg-no-repeat"
            style={{
              backgroundImage: company?.background_photo
                ? `url(${company?.background_photo})`
                : `url('/default_background_company.png')`,
              borderRadius: 12,
            }}
          >
            <div className="absolute top-[16px] right-[16px] flex">
              <button onClick={() => removeFromFavorites.mutate(company.id)}>
                <Icon
                  icon={"/favorite_icon_active.svg"}
                  width={24}
                  height={24}
                />
              </button>
            </div>
            <div className="flex items-center justify-center w-[84px] rounded-full h-[84px] bg-[#BEAAAA] absolute top-[54px] tablet:top-[54px] mobile:top-[32px]">
              <Image
                className="w-[84px] rounded-full h-auto object-cover"
                src={company?.logo || "/logo_default.png"}
                alt={"logo"}
                width={84}
                height={84}
              />
            </div>
          </div>

          <div className="flex flex-col px-[18px] py-4">
            <div className="flex flex-col justify-center items-center gap-1">
              <span className="flex flex-row">
                <h2 className="text-base font-medium text-black-200 text-center">
                  {company?.name}
                </h2>
              </span>
              <p className="text-xs text-gray-500 font-normal">
                {t("completedOrders")}:{" "}
                <span className="text-base text-black-100 px-2">22</span>
              </p>
              <span className="text-base opacity-55 flex flex-row font-normal text-[#3B3F5C]">
                {stars.map((star) => (
                  <Icon
                    key={star}
                    icon={"/star_feedback_in.svg"}
                    width={16}
                    height={16}
                  />
                ))}
                0 {t("reviews")}
              </span>
            </div>
            <button
              onClick={() => onNavigate(company?.slug, company?.id)}
              className="rounded-[188px] py-3 border border-[#00000014] text-base font-medium bg-sky-600 text-blue-200 group-hover:bg-blue-200 group-hover:text-sky-600 transition duration-300 mt-5"
            >
              {t("orderCleaning")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
