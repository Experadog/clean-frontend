import Icon from "@/components/UI/icon/icon";
import { Link } from "@/i18n/routing";
import { formatPhoneNumber } from "@/utls";
import Cookies from 'js-cookie';
import { useTranslations } from "next-intl";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { User } from "../../layout";
import { nav as navData } from "./utils";

export default function Sidebar({
  user,
  onItemClick,
}: {
  user: User;
  onItemClick: () => void;
}) {
  const t = useTranslations();
  const nav = navData(t);
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<number>(-1);

  useEffect(() => {
    if (pathname === "/account/cabinet") {
      setActiveTab(-1);
    } else {
      const currentTab = nav.find((link) => pathname.includes(link.link));
      setActiveTab(currentTab ? currentTab.indexNumber : -1);
    }
  }, [pathname, nav]);

  const logOut = () => {
    // localStorage.removeItem("access_token");
    Cookies.remove("access_token");
    window.location.reload();
  };

  return (
    <div className="flex p-7 tablet:p-2 bg-white h-screen rounded-xl mobile:rounded-none flex-col shadow-md tablet:shadow-none my-6 tablet:my-0 ">
      <Link
        href={`/account/cabinet`}
        className="tablet:mt-3"
        onClick={() => {
          setActiveTab(-1);
          onItemClick();
        }}
      >
        <div className={`flex flex-row justify-between rounded-[100px] p-2 transition duration-300 ${activeTab === -1
          ? "bg-sky-400"
          : "hover:bg-sky-400"
          }`}>
          <Image
            src={user?.avatar ? user?.avatar : `/Avatar.png`}
            alt={"avatar"}
            width={44}
            height={44}
            className="rounded-full w-11 h-11 object-cover"
            unoptimized
          />
          <div className="flex flex-col justify-center">
            <p className="font-bold text-sm">
              <span className="capitalize">{user?.first_name}</span>{" "}
              <span className="capitalize">{user?.last_name}</span>
            </p>
            <p className="text-[10px]">{formatPhoneNumber(user?.phone)}</p>
          </div>
          <Icon icon="/chevron-right.svg" width={24} height={24} />
        </div>
      </Link>

      <div className="border-y py-5 my-5 tablet:my-3">
        <p className="text-xs text-silver-100">{t("main")}</p>
        <ul className="flex flex-col border-b pb-6">
          {nav.map((link, key) => {
            return (
              <Link
                onClick={() => {
                  setActiveTab(link.indexNumber);
                  onItemClick();
                }}
                href={`/account${link.link}`}
                className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 ${activeTab === link.indexNumber
                  ? "bg-sky-400 text-[#2F80ED]"
                  : "bg-white text-silver-100 hover:bg-sky-400 hover:text-[#2F80ED]"
                  }`}
                key={key}
              >
                <Icon icon={link.icon} width={24} height={24} />
                {link.title}
              </Link>
            );
          })}
        </ul>

        <p className="text-xs text-silver-100 mt-8 tablet:mt-5">{t("settings")}</p>
        <button
          className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-silver-100 hover:bg-sky-400 hover:text-[#2F80ED] w-full cursor-not-allowed`}
        >
          <Icon icon="/settings_icon.svg" width={24} height={24} />
          {t("settings")}
        </button>
      </div>
      <div className="border-b py-5 my-5 tablet:py-2 tablet:mt-0">
        <ul>
          <p className="text-xs text-silver-100">{t("other")}</p>
          <button
            className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-silver-100 hover:bg-sky-400 hover:text-[#2F80ED] w-full cursor-not-allowed`}
          >
            <Icon icon="/question_icon.svg" width={24} height={24} />
            {t("help")}
          </button>
          <button
            onClick={logOut}
            className={`flex text-sm py-2 px-5 gap-2 items-center font-medium rounded-[100px] my-2 transition duration-300 bg-white text-[#D55F5A] hover:bg-sky-400 w-full cursor-not-allowed`}
          >
            <Icon icon="/quit_icon.svg" width={24} height={24} />
            {t("quit")}
          </button>
        </ul>
      </div>
    </div>
  );
}
