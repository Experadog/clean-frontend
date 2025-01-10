import Icon from "@/components/UI/icon/icon";
import Image from "next/image";
import React from "react";
import { nav } from "./utils";
import { Link } from "@/i18n/routing";
import { User } from "../../layout";

export default function Sidebar({ user }: { user: User }) {
  return (
    <div className="flex p-7 bg-white h-screen rounded-xl flex-col">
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
                href={`/account/${link.link}`}
                className="flex text-sm py-2 px-5 gap-2 items-center text-silver-100 font-medium bg-white rounded-[100px] my-2 hover:bg-sky-400 hover:text-sky-500"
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
