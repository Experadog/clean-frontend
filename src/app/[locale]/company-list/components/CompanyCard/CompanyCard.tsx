/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import Image from "next/image";
import { CategoryChildren, CompanyItemType } from "../../types";
import { Locale } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import default_image from "../../../../../../public/default_background_company.png";
import DefaultLogo from "../../../../../../public/logo_default.png";
import { useParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createFavorites,
  deleteFavorites,
} from "@/app/[locale]/account/api/api";

interface FavoriteItem {
  id: number;
  company: number; // Referring to the company id
  // Add any other properties related to favorites here if necessary
}

interface CompanyCardProps extends CompanyItemType {
  favoritesData: FavoriteItem[];
}

export default function CompanyCard({
  name,
  id,
  logo,
  background_photo,
  slug,
  services,
  favoritesData,
}: CompanyCardProps) {
  const queryClient = useQueryClient();
  const params = useParams();
  const currentLocale = params.locale as Locale;
  const t = useTranslations();
  // const navigation = useRouter();
  const [stars] = useState([1, 2, 3, 4, 5]);

  // Проверяем, находится ли компания в избранном
  const isFavorite = favoritesData.some((fav: any) => fav.company === id);

  // Мутации
  const addToFavorites = useMutation({
    mutationFn: async () => {
      const response = await createFavorites(id);
      return response.data;
    },
    onSuccess: (newFavorite) => {
      // Обновляем данные для запроса "favorites" с новым элементом
      queryClient.setQueryData(["favorites"], (oldData: any = []) => [
        ...oldData,
        newFavorite,
      ]);
      // Инвалидация запроса после добавления нового избранного
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const removeFromFavorites = useMutation({
    mutationFn: async () => {
      const favorite = favoritesData.find(
        (fav: { company: number }) => fav.company === id
      );
      if (!favorite) return;
      await deleteFavorites(favorite.id);
    },
    onSuccess: () => {
      // Обновляем данные для запроса "favorites" после удаления
      queryClient.setQueryData(["favorites"], (oldData: any = []) =>
        oldData.filter((fav: any) => fav.company !== id)
      );
      // Инвалидация запроса после удаления из избранного
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  // Тоггл избранного
  const toggleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites.mutate();
    } else {
      addToFavorites.mutate();
    }
  };

  const onNavigate = (slug: string, id: number) => {
    const isLocalhost = window.location.hostname === "localhost";
    const protocol = window.location.protocol;
    const subdomain = isLocalhost
      ? `${slug}.localhost:3000`
      : `${slug}.front.clean.kg`;

    localStorage.setItem("companyId", JSON.stringify(id));
    window.location.href = `${protocol}//${subdomain}`;
  };

  return (
    <div
      className="min-h-[451px] bg-[#FFFFFF] relative tablet:h[451px] mobile:h-[451px] justify-between table:self-center border border-[#ECECEC] flex mobile:w-full flex-col  rounded-2xl bg-white hover:cursor-pointer transform transition-transform duration-300 hover:scale-105 group"
      key={id}
    >
      <div
        className="flex border justify-center items-center bg-[length:100%_100%]  rounded-xl h-[152px] tablet:h-[158px] mobile:h-[158px] bg-center bg-no-repeat"
        style={{
          backgroundImage: background_photo
            ? `url(${background_photo}) `
            : `url(${default_image})`,
          borderRadius: 12,
        }}
      >
        <div className="absolute top-[16px] right-[16px] flex">
          <button onClick={toggleFavorite}>
            <Icon
              icon={
                isFavorite ? "/favorite_icon_active.svg" : "/favorite_icon.svg"
              }
              width={24}
              height={24}
            />
          </button>
        </div>
        <div className="flex items-center justify-center w-[84px] rounded-full h-[84px] bg-[#BEAAAA] absolute top-[108px]   tablet:top-[108px] mobile:top-[82px] ">
          <Image
            className="w-[84px] rounded-full h-auto object-cover"
            src={logo || DefaultLogo}
            alt={"logo"}
            width={84}
            height={84}
          />
        </div>
      </div>

      <div className="flex flex-col px-[18px] py-4 mt-8">
        <div className="flex flex-col justify-center items-center gap-1">
          <span className="flex flex-row">
            <h2 className="text-base font-medium text-black-200 text-center">
              {name}
            </h2>
          </span>
          <p className="text-xs text-gray-500 font-normal">
            {t("completedOrders")}:
            <span className="text-base text-black-100 px-2">22</span>
          </p>
          <span className="text-base opacity-55 flex flex-row font-normal text-[#3B3F5C]">
            {stars.map((star) => {
              return (
                <Icon
                  key={star}
                  icon={"/star_feedback_in.svg"}
                  width={16}
                  height={16}
                />
              );
            })}
            0 {t("reviews")}
          </span>
        </div>

        <div className="gap-2 grid grid-cols-2 flex-1  scroll-smooth mb-6 mt-4">
          {services.slice(0, 4).map((service: CategoryChildren) => {
            return (
              <button
                title={String(
                  service[`name_${currentLocale}` as keyof CategoryChildren] ??
                    (service.name_ru as string)
                )}
                key={service.id}
                className="rounded-[100px] text-[#000000] whitespace-nowrap overflow-hidden truncate text-ellipsis bg-gray-600 text-xs px-3 py-3"
              >
                {service[`name_${currentLocale}` as keyof CategoryChildren] ??
                  service.name_ru}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => onNavigate(slug, id)}
          className="rounded-[188px] py-3  border border-[#00000014] text-base font-medium bg-sky-600 text-blue-200 group-hover:bg-blue-200 group-hover:text-sky-600 transition duration-300"
        >
          {t("orderCleaning")}
        </button>
      </div>
    </div>
  );
}
