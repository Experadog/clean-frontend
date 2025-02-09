import Icon from "@/components/UI/icon/icon";
import Image from "next/image";
import React, { useState } from "react";
import { nav } from "./utils";
import { Link } from "@/i18n/routing";
import { User } from "../../layout";

export default function Sidebar({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<number>(0);
  return (
    <div className="flex p-7 bg-white h-screen rounded-xl flex-col shadow-md">
      <div className="flex flex-row justify-between">
        <Image
          src={"/Avatar.png"}
          alt={"avatar"}
          width={44}
          height={44}
          unoptimized
        />
        <div className="flex  flex-col justify-center">
          <p className="font-bold text-sm">{user?.first_name}</p>
          <p className="text-[10px]">ПРОДУКТ МЕНЕДЖЕР</p>
        </div>
        <Icon icon={"/chevron-right.svg"} width={24} height={24} />
      </div>
      <div className="border-y py-5 my-5">
        <p className="text-xs text-silver-100">Главные</p>
        <ul className="flex flex-col">
          {nav.map((link, key) => {
            return (
              <Link
                onClick={() => setActiveTab(key)}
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
      </div>
    </div>
  );
}
