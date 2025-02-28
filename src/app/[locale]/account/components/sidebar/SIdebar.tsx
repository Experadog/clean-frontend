import Icon from "@/components/UI/icon/icon";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { nav } from "./utils";
import { Link } from "@/i18n/routing";
import { usePathname } from "next/navigation";
import { User } from "../../layout";

export default function Sidebar({ user }: {user: User}) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<number>();

  useEffect(() => {
    const currentTab = nav.find((link) => pathname.includes(link.link));
    setActiveTab(currentTab ? currentTab.indexNumber : 0);
  }, [pathname]);

  return (
    <div className="flex p-7 bg-white h-screen rounded-xl flex-col shadow-md my-6 ">
      <div className="flex flex-row justify-between">
        <Image
          src={user?.avatar ? user?.avatar : `/Avatar.png`}
          alt={"avatar"}
          width={44}
          height={44}
          unoptimized
        />
        <div className="flex flex-col justify-center">
          <p className="font-bold text-sm">
            <span className="capitalize">{user?.first_name}</span>{" "}
            <span className="capitalize">{user?.last_name}</span>
          </p>
          <p className="text-[10px]">+{user?.phone}</p>
        </div>
        <Icon icon={"/chevron-right.svg"} width={24} height={24} />
      </div>
      <div className="border-y py-5 my-5">
        <p className="text-xs text-silver-100">Главные</p>
        <ul className="flex flex-col">
          {nav.map((link, key) => {
            return (
              <Link
                onClick={() => setActiveTab(link.indexNumber)}
                href={`/account${link.link}`}
                className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 ${
                  activeTab === key
                    ? "bg-sky-400 text-sky-500"
                    : "bg-white text-silver-100 hover:bg-sky-400 hover:text-sky-500"
                }`}
                key={key}
              >
                <Icon icon={link.icon} width={24} height={24} />
                {link.title}
              </Link>
            );
          })}
        </ul>
        <p className="text-xs text-silver-100">Настройки</p>
        <Link
          href={"#"}
          className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-silver-100 hover:bg-sky-400 hover:text-sky-500`}
        >
          <Icon icon="/settings_icon.svg" width={24} height={24} />
          Настройки
        </Link>
      </div>
      <div className="border-b py-5 my-5">
        <ul>
          <p className="text-xs text-silver-100">Другие</p>
          <Link
            href={"#"}
            className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-silver-100 hover:bg-sky-400 hover:text-sky-500`}
          >
            <Icon icon="/question_icon.svg" width={24} height={24} />
            Помощь
          </Link>
          <Link
            href={"#"}
            className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-[#D55F5A] hover:bg-sky-400`}
          >
            <Icon icon="/quit_icon.svg" width={24} height={24} />
            Выйти
          </Link>
        </ul>
      </div>
    </div>
  );
}
