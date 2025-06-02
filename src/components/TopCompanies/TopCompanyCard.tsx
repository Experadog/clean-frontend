/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createFavorites,
  deleteFavorites,
} from "@/app/[locale]/account/api/api";
import {
  CategoryChildren,
  CompanyItemType,
} from "@/app/[locale]/company-list/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import Icon from "../UI/icon/icon";

interface FavoriteItem {
  id: number;
  company: number;
}

interface CompanyCardProps extends CompanyItemType {
  favoritesData: FavoriteItem[];
}

export default function TopCompanyCard({
  id,
  background_photo,
  logo,
  name,
  services,
  slug,
  certified_company,
  favoritesData,
}: CompanyCardProps) {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const params = useParams();
  const currentLocale = params.locale as string;
  const locale = useLocale(); // Надежный способ получения языка
  const stars = Array(5).fill(0);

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

  const onNavigateCompany = () => {
    const domain = window.location.hostname.includes("localhost")
      ? `${slug}.localhost:3000`
      : `${slug}.front.clean.kg`;
  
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
    <div
      onClick={onNavigateCompany}
      className="z-[11] rounded-2xl w-[23%] tablet:w-[47%] mobile:w-full border hover:cursor-pointer transform transition-transform duration-300 hover:scale-105"
    >
      <div
        className="relative flex justify-center flex-1 pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-full h-[158px]"
        style={{
          backgroundImage: background_photo
            ? `url(${background_photo})`
            : "url('/default_background_company.png')",
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite();
          }}
          className="absolute top-4 right-4 z-[12]"
        >
          <Icon
            icon={
              isFavorite ? "/favorite_icon_active.svg" : "/favorite_icon.svg"
            }
            width={24}
            height={24}
            style="w-6 h-6"
          />
        </button>

        <div className="absolute top-[73%]">
          <div className="border-2 h-20 w-20 flex justify-center rounded-full bg-white">
            <Image
              className="rounded-full object-fill w-20 max-h-20"
              src={logo ? logo : "/logo_default.png"}
              alt="logo"
              width={84}
              height={84}
            />
          </div>
          {certified_company && (
            <Icon
              icon="/certificate_company_icon.svg"
              width={24}
              height={24}
              style="absolute bottom-0 right-0"
            />
          )}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center mt-12">
        <h2 className="text-base px-3 text-center font-medium">{name}</h2>
        <p className="text-xs text-gray-500 font-normal">
          {t("completedOrders")}:{" "}
          <span className="text-xs text-black-100 px-3">0</span>
        </p>
        <span className="text-base opacity-55 flex items-center font-normal">
          {stars.map((_, i) => (
            <Icon key={i} icon="/star_feedback_in.svg" width={16} height={16} />
          ))}
          <span className="ml-[7px]">0 {t("reviews")}</span>
        </span>
      </div>

      <div className="gap-2 flex flex-wrap p-3 justify-center">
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
                  className="rounded-[100px] bg-gray-600 px-3 py-5 cursor-default min-w-[116px]"
                  disabled
                >
                  {/* Пустая кнопка */}
                </button>
              );
            })}
      </div>
    </div>
  );
}
