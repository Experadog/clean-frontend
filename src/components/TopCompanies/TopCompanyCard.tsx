import { FavoriteType } from "@/app/[locale]/[slug]/types";
import {
  createFavorites,
  deleteFavorites,
} from "@/app/[locale]/account/api/api";
import {
  CompanyItemType,
  ServiceChildren,
} from "@/app/[locale]/cleaning-companies/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import Icon from "../UI/icon/icon";

interface CompanyCardProps extends CompanyItemType {
  favoritesData: FavoriteType[];
  priorityBg?: boolean;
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
  is_favorite,
  priorityBg = false,
}: CompanyCardProps) {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const params = useParams();
  const currentLocale = params.locale as string;
  const locale = useLocale();
  const stars = Array(5).fill(0);

  // const isFavorite = favoritesData?.some((fav: FavoriteType) => fav.company === id) || false;
  const isFavorite = is_favorite

  const addToFavorites = useMutation({
    mutationFn: async () => {
      const response = await createFavorites(id);
      return response.data;
    },
    onSuccess: (newFavorite) => {
      queryClient.setQueryData<FavoriteType[]>(["favorites"], (oldData = []) => [
        ...oldData,
        newFavorite,
      ]);
    },
  });

  const removeFromFavorites = useMutation({
    mutationFn: async () => {
      const favorite = favoritesData.find(
        (fav: FavoriteType) => fav.company === id
      );
      if (!favorite) return;
      await deleteFavorites(favorite.id);
    },
    onSuccess: () => {
      queryClient.setQueryData<FavoriteType[]>(["favorites"], (oldData = []) =>
        oldData.filter((fav: FavoriteType) => fav.company !== id)
      );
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
    <div
      onClick={onNavigateCompany}
      className="z-[11] rounded-2xl w-[23%] tablet:w-[47%] mobile:w-full border hover:cursor-pointer transform transition-transform duration-300 hover:scale-105"
    >
      {/* === Верхняя картинка как настоящий <Image> вместо background-image === */}
      <div
        className="relative flex justify-center rounded-xl w-full h-[158px]"
        // нейтральная подложка, если фон ещё не загрузился
        style={{ backgroundColor: "#F2F2F2" }}
      >
        {/* Маска только для фона */}
        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
          <Image
            src={background_photo || "/default_background_company.png"}
            alt=""
            fill
            className="object-cover object-center transition-opacity duration-200 ease-out"
            sizes="(min-width:1280px) 23vw, (min-width:768px) 47vw, 100vw"
            priority={priorityBg}
            fetchPriority={priorityBg ? "high" : "auto"}
            placeholder="blur"
            blurDataURL="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='20'%3E%3Crect width='100%25' height='100%25' fill='%23F2F2F2'/%3E%3C/svg%3E"
            style={{ opacity: 0.001 }}
            onLoad={(e) => {
              const img = e.currentTarget;
              if (!img.src.startsWith("data:")) {
                img.style.opacity = "1";
              }
            }}
          />
        </div>

        {/* Кнопка избранного поверх маски */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite();
          }}
          className="absolute top-4 right-4 z-[2]"
        >
          <Icon
            icon={is_favorite ? "/favorite_icon_active.svg" : "/favorite_icon.svg"}
            width={24}
            height={24}
            className="w-6 h-6"
          />
        </button>

        {/* Логотип поверх, наполовину «снаружи» — НЕ обрезается */}
        <div className="absolute top-[73%] left-1/2 -translate-x-1/2 z-[2]">
          <div className="border-2 h-20 w-20 flex justify-center rounded-full bg-white">
            <Image
              className="rounded-full object-fill w-20 max-h-20"
              src={logo || "/logo_default.png"}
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
              className="absolute bottom-0 right-0"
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
                  `name_${currentLocale}` as keyof ServiceChildren
                  ] ?? (service.name_ky as string)
                )}
                key={service.id}
                className="rounded-[100px] text-[#000000] whitespace-nowrap overflow-hidden truncate text-ellipsis bg-gray-600 text-xs px-3 py-3 max-w-[129px]"
              >
                {service[
                  `name_${currentLocale}` as keyof ServiceChildren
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
