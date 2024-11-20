import React from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();
  console.log(pathname);
  const router = useRouter();
  console.log(router);
  const navArray = [
    {
      name: "Главная",
      icon: "/home_icon.svg",
      path: "/",
    },
    {
      name: "Услуги",
      icon: "star_icon.svg",
      path: "/services",
    },
    {
      name: "Избранные",
      icon: "/heart_icon.svg",
      path: "/saves",
    },
    {
      name: "Аккаунт",
      icon: "/user_icon.svg",
      path: "/account",
    },
  ];
  return (
    <div className=" px-4 mobile:flex hidden z-10 bg-white drop-shadow-bottom-nav fixed w-full bottom-0 flex-row rounded-t-[26px]  items-center justify-between h-[74px]">
      {navArray.map((item, key) => (
        <div
          className={`px-3 rounded-full ${
            pathname === item.path ? "bg-blue" : "bg-white"
          } w-[44px] h-[44px] items-center justify-center flex flex-col`}
          key={key}
        >
          <Image width={24} height={24} alt="icon" src={item.icon} />
          <p
            className={`text-[10px] font-normal ${
              pathname === item.path ? "hidden" : "block"
            }`}
          >
            {item.name}
          </p>
        </div>
      ))}
    </div>
  );
}
