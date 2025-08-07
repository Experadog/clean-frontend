/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  createFavorites,
  deleteFavorites,
} from "@/app/[locale]/account/api/api";
import Icon from "@/components/UI/icon/icon";
import { Locale } from "@/i18n/routing";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Cookies from 'js-cookie';
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CategoryChildren, CompanyItemType } from "../../types";

export interface FavoriteItem {
  id: number;
  company: number;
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
  const locale = useLocale();
  const t = useTranslations();
  // const navigation = useRouter();
  const [stars] = useState([1, 2, 3, 4, 5]);

  const isFavorite = Array.isArray(favoritesData)
  ? favoritesData.some((fav: FavoriteItem) => fav.company === id)
  : false;

  const addToFavorites = useMutation({
    mutationFn: async () => {
      const response = await createFavorites(id);
      return response.data;
    },
    onSuccess: (newFavorite) => {
      queryClient.setQueryData(["favorites"], (oldData: any = []) => [
        ...oldData,
        newFavorite,
      ]);
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const removeFromFavorites = useMutation({
    mutationFn: async () => {
      const favorite = favoritesData.find((fav) => fav.company === id);
      if (!favorite) throw new Error("Favorite not found");
      await deleteFavorites(favorite.id);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["favorites"] });

      const previousFavorites = queryClient.getQueryData<FavoriteItem[]>(["favorites"]);

      const updatedFavorites = previousFavorites?.filter((fav) => fav.company !== id) ?? [];

      queryClient.setQueryData(["favorites"], updatedFavorites);

      return { previousFavorites };
    },
    onError: (_err, _vars, context) => {
      // Вернуть предыдущее состояние, если запрос не удался
      if (context?.previousFavorites) {
        queryClient.setQueryData(["favorites"], context.previousFavorites);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });


  const toggleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites.mutate();
    } else {
      addToFavorites.mutate();
    }
  };

  const onNavigateCompany = () => {
    const domain = window.location.hostname.includes("localhost")
      ? `${slug}.localhost:3000`
      : `${slug}.clean.kg`;

    const url = `${window.location.protocol}//${domain}/${locale}`;

    const cookieOptions = {
      path: "/",
      expires: 7,
      domain: window.location.hostname.includes("localhost") ? undefined : ".clean.kg",
    };

    Cookies.set("companyId", String(id), cookieOptions);

    window.location.href = url;
  };


  return (
    <div className="rounded-2xl mobile:w-full border hover:cursor-default transform transition-transform duration-300 hover:scale-105 group flex flex-col justify-between">
      <div>
        <div
          className="relative flex justify-center flex-1 pb-16 bg-cover  bg-center bg-no-repeat rounded-xl w-full min-h-[158px] max-h-[158px]"
          style={{
            backgroundImage: background_photo
              ? `url(${background_photo}) `
              : "url('/default_background_company.png')",
            borderRadius: 12,
          }}
        >
          <div className="absolute top-[16px] right-[16px] flex">
            <button onClick={toggleFavorite}>
              <Icon
                icon={
                  isFavorite
                    ? "/favorite_icon_active.svg"
                    : "/favorite_icon.svg"
                }
                width={24}
                height={24}
              />
            </button>
          </div>
          <div className="flex items-center justify-center w-[84px] rounded-full h-[84px] bg-[#BEAAAA] absolute top-[108px]   tablet:top-[108px] mobile:bottom-[42px] ">
            <Image
              className="w-[84px] rounded-full max-h-[84px] object-cover"
              src={logo || "/logo_default.png"}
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
              <span className="text-xs text-black-100 px-1">0</span>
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
              <span className="ml-[7px]">0 {t("reviews")}</span>
            </span>
          </div>

          <div className="gap-2 flex flex-wrap pt-3 justify-center">
            {[0, 1, 2, 3].map((index) => {
              const service = services?.[index];

              if (service) {
                return (
                  <button
                    title={String(
                      service[
                      `name_${currentLocale}` as keyof CategoryChildren
                      ] ?? (service.name_ky as string)
                    )}
                    key={service.id}
                    className="rounded-[100px] text-[#000000] whitespace-nowrap overflow-hidden truncate text-ellipsis bg-gray-600 text-xs px-3 py-3 max-w-[129px]"
                  >
                    {service[
                      `name_${currentLocale}` as keyof CategoryChildren
                    ] ?? service.name_ky}
                  </button>
                );
              }

              return (
                <button
                  key={`empty-${index}`}
                  className="rounded-[100px] bg-gray-600 px-3 py-5 cursor-default min-w-[129px]"
                  disabled
                >
                  {/* Пустая кнопка */}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="px-[18px] pb-4 flex items-center justify-center">
        <button
          onClick={() => onNavigateCompany()}
          className="rounded-[188px] w-full py-3 border border-[#00000014] text-base font-medium bg-sky-600 text-blue-200 group-hover:bg-blue-200 group-hover:text-sky-600 transition duration-300"
        >
          {t("orderCleaning")}
        </button>
      </div>
    </div>
  );
}
