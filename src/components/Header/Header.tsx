"use client";
import { useReservationContext } from "@/Context/ReservationContext";
import { getUserApi } from "@/app/[locale]/account/api/api";
import HeaderRoutes from "@/app/[locale]/reservation/components/Header/HeaderRoutes";
import { Locale, usePathname } from "@/i18n/routing";
import { logOutUser } from "@/utls/logOutUser";
import { DEFAULT_LOCALE, replaceLocaleInPath } from "@/utls/replaceLocaleInPath";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Cities } from "../Cities/Cities";
import Login from "../Login/Login";
import OTP from "../OTP";
import Registration from "../Registration/Registration";
import Icon from "../UI/icon/icon";
import BottomNav from "./BottomNav";

export default function Header() {

  const { resolvedLocale, languageMap } = useReservationContext();
  const displayLang = languageMap[resolvedLocale] ?? resolvedLocale ?? "Кыр";

  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const currentLocale = params.locale as Locale;
  const [loginModal, setLoginModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const hideHeaderPaths = ["/privacy-policy", "/personal-data-consent"];
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setAccessToken(Cookies.get("access_token") ?? null);
    read();

    window.addEventListener("focus", read);

    const onAuthChanged = () => read();
    window.addEventListener("clean:authChanged", onAuthChanged);

    return () => {
      window.removeEventListener("focus", read);
      window.removeEventListener("clean:authChanged", onAuthChanged);
    };
  }, []);

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLLIElement | null>(null);
  const accountRef = useRef<HTMLLIElement | null>(null);
  const isReservationPath = pathname.includes("/reservation/");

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
    if (
      accountRef.current &&
      e.target instanceof Node &&
      !accountRef.current.contains(e.target)
    ) {
      setDropdownOpen(false);
    }
  }, []);

  const changeLanguage = (locale: string) => {
    setLanguageOpen(false);
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;

    let newPath = replaceLocaleInPath(pathname, locale);

    const host = window.location.hostname;
    const isLocalhost = host.includes('localhost');
    const subdomain = isLocalhost
      ? host.match(/^([^.]+)\.localhost$/)?.[1] ?? null
      : host.split('.').length > 2
        ? host.split('.')[0]
        : null;

    if (subdomain && locale === DEFAULT_LOCALE && !newPath.startsWith(`/${DEFAULT_LOCALE}`)) {
      newPath = `/${DEFAULT_LOCALE}${newPath}`;
    }

    if (newPath === pathname) {
      window.location.reload();
      return;
    }

    window.location.href = newPath;
  };

  const user = useQuery({
    queryKey: ["user-me", accessToken],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
    enabled: Boolean(accessToken),
    retry: false,
  });

  const onRegistrationUser = () => {
    setLoginModal(false);
    setRegistrationModal(true);
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  if (hideHeaderPaths.some((p) => pathname.includes(p))) {
    return null;
  }



  const onNavigateMain = () => {
    const isLocalhost = window.location.hostname.includes("localhost");
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    const hostParts = window.location.hostname.split(".");
    const hasSubdomain = isLocalhost
      ? hostParts.length > 1
      : hostParts.length > 2;

    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

    const currentLocale = window.location.pathname.split("/")[1] || "ky";

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}/${currentLocale}`;
    } else {
      window.location.href = `/${currentLocale}`;
    }
  };

  const handleNavigation = (path: string) => {
    const isLocalhost = window.location.hostname.includes("localhost");
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    const hostParts = window.location.hostname.split(".");
    const hasSubdomain = isLocalhost
      ? hostParts.length > 1
      : hostParts.length > 2;
    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}/${currentLocale}${path}`;
    } else {
      router.push(`/${currentLocale}${path}`);
    }
  };

  return (
    <>
      <header className="border-b border-b-border_gray  bg-white tablet:hidden mobile:hidden">
        <div className="container mx-auto">
          <div className="flex justify-between items-center py-4">
            <button onClick={onNavigateMain}>
              <Image height={40} width={90} src="/logo_main.svg" alt="logo" className="w-[90px] h-[40px]" />
            </button>

            {!isReservationPath ? (
              <nav className="text-base gap-5">
                <ul className="flex items-center flex-1">
                  <li
                    ref={languageRef}
                    onClick={() => setLanguageOpen(!languageIsOpen)}
                    className="flex items-center w-[130px] relative pl-8 cursor-pointer z-20"
                  >
                    <Image
                      width={24}
                      height={24}
                      src={"/global-line.svg"}
                      alt={"lang"}
                    />
                    <p className="px-2 text-[#000000] w-full">{displayLang}</p>
                    {languageIsOpen ? (
                      <ul className="flex flex-col bg-white absolute border rounded-[10px] top-11 w-full">
                        <li
                          onClick={() => changeLanguage("ky")}
                          className={`${resolvedLocale === "ky" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                            } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/ky_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Кыргызча</p>
                          </div>
                        </li>
                        <li
                          onClick={() => changeLanguage("ru")}
                          className={`${resolvedLocale === "ru" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                            } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/ru_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Русский</p>
                          </div>
                        </li>

                        <li
                          onClick={() => changeLanguage("en")}
                          className={`${resolvedLocale === "en" ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                            } flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/en_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">English</p>
                          </div>
                        </li>
                      </ul>
                    ) : null}
                  </li>

                  <Cities
                    cityIsOpen={cityIsOpen}
                    setCityIsOpen={setCityIsOpen}
                    cityRef={cityRef}
                  />

                  <li
                    ref={accountRef}
                    className="relative flex items-center justify-end ml-6 px-2"
                  >
                    <div
                      className="border hover:cursor-pointer border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2 gap-2"
                      onClick={() => setDropdownOpen(!isDropdownOpen)}
                    >
                      <Image
                        width={24}
                        height={24}
                        className="w-6 h-6"
                        src="/menu.svg"
                        alt="menu"
                      />

                      {user?.data ? (
                        <Image
                          width={24}
                          height={24}
                          src={user?.data.avatar ?? `/avatar.svg`}
                          alt="avatar icon"
                          className="rounded-full w-7 h-7 object-cover"
                        />
                      ) : (
                        <Image
                          width={24}
                          height={24}
                          src="/avatar.svg"
                          alt="avatar_icon"
                          className="rounded-full w-7 h-7"
                        />
                      )}
                    </div>

                    {isDropdownOpen && (
                      <div className="absolute top-full right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-lg flex flex-col gap-1 p-2 z-40">
                        {user?.data ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavigation("/account/cabinet");
                                setDropdownOpen(false);
                              }}
                              className="w-full px-4 py-2 rounded-xl hover:bg-sky-400"
                            >
                              {t("account")}
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavigation("/account/orders");
                                setDropdownOpen(false);
                              }}
                              className="w-full px-4 py-2 rounded-xl hover:bg-sky-400"
                            >
                              {t("myOrders")}
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavigation("/account/favorites");
                                setDropdownOpen(false);
                              }}
                              className="w-full px-4 py-2 rounded-xl hover:bg-sky-400"
                            >
                              {t("favorites")}
                            </button>

                            <div className="border-t pt-1">
                              <button
                                onClick={logOutUser}
                                className="w-full px-4 py-2 rounded-xl hover:bg-[#D91A1A] hover:text-white"
                              >
                                {t("quit")}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setLoginModal(true);
                                setDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2 rounded-xl hover:bg-sky-400"
                            >
                              {t("login")}
                            </button>
                            <button
                              onClick={() => {
                                setRegistrationModal(true);
                                setDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2 rounded-xl hover:bg-sky-400"
                            >
                              {t("register")}
                            </button>
                          </>
                        )}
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
      {
        !isReservationPath && (
          <BottomNav user={user?.data} setLoginModal={setLoginModal} />
        )
      }
      <Registration
        isVisible={registrationModal}
        setIsVisible={setRegistrationModal}
        setOtp={setOtpModal}
      />
    </>
  );
}
