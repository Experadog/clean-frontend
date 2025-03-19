"use client";
import Image from "next/image";
import Login from "../Login/Login";
import OTP from "../OTP";
import BottomNav from "./BottomNav";
import Registration from "../Registration/Registration";
import Icon from "../UI/icon/icon";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, usePathname, Locale, Link } from "@/i18n/routing";
import { getUserApi } from "@/app/[locale]/account/api/api";
import { useQuery } from "@tanstack/react-query";

import { useReservationContext } from "@/Context/ReservationContext";
import HeaderRoutes from "@/app/[locale]/reservation/components/Header/HeaderRoutes";

export default function Header() {
  const { resolvedLocale, languageMap, language, setLanguage } =
    useReservationContext();

  const router = useRouter();
  const pathname = usePathname();
  const [loginModal, setLoginModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);
  const [city, setCity] = useState("Бишкек");

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLLIElement | null>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      languageRef.current &&
      e.target instanceof Node &&
      !languageRef.current.contains(e.target)
    ) {
      setLanguageOpen(false);
    }
    if (
      cityRef.current &&
      e.target instanceof Node &&
      !cityRef.current.contains(e.target)
    ) {
      setCityIsOpen(false);
    }
  }, []);

  const changeLanguage = (locale: string) => {
    const languageLabel = languageMap[locale] || "Рус";
    setLanguage(languageLabel);
    setLanguageOpen(false);

    router.replace({ pathname }, { locale: locale as Locale });
  };

  const user = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  const onRegistrationUser = () => {
    setLoginModal(false);
    setRegistrationModal(true);
  };

  useEffect(() => {
    setLanguage(languageMap[resolvedLocale] || "Рус");
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside, languageMap, resolvedLocale, setLanguage]);

  const onNavigateMain = () => {
    const isLocalhost = window.location.hostname.includes("localhost");
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    const hostParts = window.location.hostname.split(".");
    const hasSubdomain = isLocalhost
      ? hostParts.length > 1
      : hostParts.length > 2;

    const baseDomain = isLocalhost ? `localhost${port}` : "front.clean.kg";

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}/ru`;
    } else {
      window.location.href = "/ru";
    }
  };

  return (
    <>
      <header className="border-b border-b-border_gray  bg-white tablet:hidden mobile:hidden">
        <div className="container mx-auto">
          <div className="flex justify-between items-center py-4">
            <button onClick={onNavigateMain}>
              <Image
                height={40}
                width={90}
                src="/logo_main.svg"
                alt="logo"
              />
            </button>

            {!usePathname().includes("/reservation/") ? (
              <nav className="text-base gap-5">
                <ul className="flex align-center flex-1">
                  <li
                    ref={languageRef}
                    onClick={() => setLanguageOpen(!languageIsOpen)}
                    className="flex items-center w-[130px] relative px-8 cursor-pointer z-20"
                  >
                    <Image
                      width={24}
                      height={24}
                      src={"/global-line.svg"}
                      alt={"lang"}
                    />
                    <p className="px-2 text-[#000000] w-full">{language}</p>
                    {languageIsOpen ? (
                      <ul className="flex flex-col bg-white absolute rounded-[10px] top-11 w-full">
                        <li
                          onClick={() => changeLanguage("ru")}
                          className={`${
                            language === "Рус" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                          } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/russian_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Русский</p>
                          </div>
                        </li>

                        <li
                          onClick={() => changeLanguage("en")}
                          className={`${
                            language === "Eng" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                          } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/english_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">English</p>
                          </div>
                        </li>

                        <li
                          onClick={() => changeLanguage("ky")}
                          className={`${
                            language === "Кыр" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                          } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/kyrgyz_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Кыргызский</p>
                          </div>
                        </li>
                      </ul>
                    ) : null}
                  </li>
                  <li
                    ref={cityRef}
                    className="flex align-center relative px-2 flex-1 basis-6"
                  >
                    <button
                      onClick={() => {
                        setCityIsOpen(!cityIsOpen);
                      }}
                      className="flex w-[80px] gap-2 flex-row items-center text-[#000000]"
                    >
                      <span className="flex-1">{city}</span>
                      <Icon icon={"/bottom_icon.svg"} width={10} height={6} />
                    </button>
                    {cityIsOpen ? (
                      <ul className="flex flex-col border bg-white absolute rounded-[10px] top-11 w-full">
                        <li
                          onClick={() => {
                            setCity("Бишкек");
                            setCityIsOpen(false);
                          }}
                          className={`flex-row  rounded-[10px] flex gap-[6px] ${
                            language ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                          } hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <p className="text-[#6B6B6B] text-sm">Бишкек</p>
                          </div>
                        </li>
                        <li
                          onClick={() => {
                            setCity("Ош");
                            setCityIsOpen(false);
                          }}
                          className="flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer"
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <p className="text-[#6B6B6B] text-sm">Ош</p>
                          </div>
                        </li>
                      </ul>
                    ) : null}
                  </li>
                  <li className="flex items-center  justify-end ml-6 px-2">
                    {user?.data ? (
                      <div className="border hover:cursor-pointer border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2">
                        <Image
                          width={24}
                          height={24}
                          src="/menu.svg"
                          alt="menu"
                        />

                        <Link
                          href={`/account/appeal`}
                          className="w-[32px] h-[32px] rounded-[100px] justify-center items-center flex overflow-hidden"
                        >
                          <Image
                            width={24}
                            height={24}
                            src={user?.data.avatar ?? `/Avatar.png`}
                            alt="avatar icon"
                          />
                        </Link>
                      </div>
                    ) : (
                      <div
                        onClick={() => setLoginModal(true)}
                        className="border border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2"
                      >
                        <Image
                          width={24}
                          height={24}
                          src="/menu.svg"
                          alt="menu"
                        />

                        <Image
                          width={24}
                          height={24}
                          src="/avatar.svg"
                          alt="avatar_icon"
                        />
                      </div>
                    )}
                  </li>
                </ul>
              </nav>
            ) : (
              <HeaderRoutes />
            )}
          </div>
        </div>
      </header>
      <Login
        loginModal={loginModal}
        setLoginModal={setLoginModal}
        setOtpModal={setOtpModal}
        setRegistrationModal={onRegistrationUser}
      />
      <OTP otpModal={otpModal} setOtpModal={setOtpModal} />
      <BottomNav />
      <Registration
        isVisible={registrationModal}
        setIsVisible={setRegistrationModal}
        setOtp={setOtpModal}
      />
    </>
  );
}
