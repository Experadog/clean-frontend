import React from "react";
import Image from "next/image";
import { Link, Locale, usePathname } from "@/i18n/routing";
import { useParams } from "next/navigation";

export default function BottomNav() {
  const params = useParams();
  const currentLocale = params.locale as Locale
  const pathName = usePathname();
  const navArray = [
    {
      name_ru: "Главная",
      name_ky: "Үй",
      name_en: "Home",
      icon: "/home_icon.svg",
      active_icon: "/home_active_icon.svg",
      path: `/`,
    },
    {
      name_ru: "Услуги",
      name_ky: "Кызматтар",
      name_en: "Services",
      icon: "/star_icon.svg",
      active_icon: "/star_active_icon.svg",
      path: `/company-list`,
    },
    {
      name_ru: "Избранное",
      name_ky: "Сүйүктүүлөр",
      name_en: "Favorites",
      icon: "/heart_icon.svg",
      active_icon: "/heart_active_icon.svg",
      path: `/account/favorites`,
    },
    {
      name_ru: "Аккаунт",
      name_ky: "Каттоо эсеби",
      name_en: "Account",
      icon: "/user_icon.svg",
      active_icon: "/user_active_icon.svg",
      path: `/account/orders`,
    },
  ];
  return (
    <div className=" border px-4 tablet:flex hidden z-10 bg-white drop-shadow-bottom-nav fixed w-full bottom-0 flex-row rounded-t-[26px]  items-center justify-between h-[74px]">
      {navArray.map((item, key) => (
        <Link
          href={item.path}
          className={`px-3 rounded-full ${
            pathName === item.path ? "bg-blue-100" : "bg-white"
          } w-[44px] h-[44px] items-center justify-center flex flex-col`}
          key={key}
        >
          <Image
            width={24}
            height={24}
            alt="icon"
            src={pathName === item.path ? item.active_icon : item.icon}
          />
          <p
            className={`text-[10px] font-normal text-[#000000] ${
              pathName === item.path ? "hidden" : "block"
            }`}
          >
            {item[`name_${currentLocale}`] ?? item.name_ru}
          </p>
        </Link>
      ))}
    </div>
  );
}
