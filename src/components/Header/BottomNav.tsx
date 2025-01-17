import React from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/routing";
// import { useTranslations } from "next-intl";

export default function BottomNav() {
  // const t = useTranslations()
  const pathName = usePathname();
  const navArray = [
    {
      name: "Главная",
      icon: "/home_icon.svg",
      active_icon: "/home_active_icon.svg",
      path: `/`,
    },
    {
      name: "Услуги",
      icon: "/star_icon.svg",
      active_icon: "/star_active_icon.svg",
      path: `/company-list`,
    },
    {
      name: "Избранное",
      icon: "/heart_icon.svg",
      active_icon: "/heart_active_icon.svg",
      path: `/account/favorites`,
    },
    {
      name: "Аккаунт",
      icon: "/user_icon.svg",
      active_icon: "/user_active_icon.svg",
      path: `/account/orders`,
    },
  ];
  return (
    <div className=" border px-4 mobile:flex hidden z-10 bg-white drop-shadow-bottom-nav fixed w-full bottom-0 flex-row rounded-t-[26px]  items-center justify-between h-[74px]">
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
            {item.name}
          </p>
        </Link>
      ))}
    </div>
  );
}
