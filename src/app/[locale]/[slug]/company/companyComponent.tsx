import Icon from "@/components/UI/icon/icon";
import { useRouter } from "@/i18n/routing";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { createFavorites, deleteFavorites } from "../../account/api/api";
import { createReservationApi } from "../api/api";
import { PhoneNumbers } from "../components/PhoneNumbers";
import { PhoneNumbersMobile } from "../components/PhoneNumbersMobile";
import { DetailCompany, FavoriteType, SocialNetwork } from "../types";
import { NAVIGATION_COMPANY, NavigationItem, SOCIAL_NETWORK_ALL, SocialData } from "../utils";

type CompanyComponentType = {
  companyData: DetailCompany;
  favoritesData: FavoriteType[];
  isCompanyLoading: boolean;
  socialData: SocialNetwork[];
  setIsVisibleLogin: (e: boolean) => void;
}


export default function CompanyComponent({ companyData, favoritesData, isCompanyLoading, socialData, setIsVisibleLogin }: CompanyComponentType) {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const params = useParams();
  const currentLocale = params.locale as string;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<number>(-1);
  const [isSertifyModalOpenMobile, setIsSertifyModalOpenMobile] = useState(false);
  const [isSertifyModalOpenDesktop, setIsSertifyModalOpenDesktop] = useState(false);
  const [stars] = useState([1, 2, 3, 4, 5]);
  const [isButtonVisible, setIsButtonVisible] = useState(true);
  const [isOrderTooltipOpenMobile, setIsOrderTooltipOpenMobile] = useState(false);
  const [isOrderTooltipOpenDesktop, setIsOrderTooltipOpenDesktop] = useState(false);
  const orderTooltipTimerMobile = useRef<number | null>(null);
  const orderTooltipTimerDesktop = useRef<number | null>(null);

  const closeTimerMobile = useRef<number | null>(null);
  const closeTimerDesktop = useRef<number | null>(null);

  const isLeadsEnabled = companyData?.settings?.is_leads;

  const isFavorite = favoritesData.some(
    (fav: FavoriteType) => fav.company === companyData?.id
  );

  const updatedIcons = useMemo(
    () =>
      SOCIAL_NETWORK_ALL.map((item) => ({
        ...item,
        link:
          socialData?.find(
            (api: SocialData) => api.social_network === item.icon
          )?.link || null,
        active:
          socialData?.some(
            (api: SocialData) => api.social_network === item.icon
          ) || false,
      })),
    [socialData]
  );

  const addToFavorites = useMutation({
    mutationFn: async () => {
      const response = await createFavorites(companyData?.id);
      return response.data;
    },
    onSuccess: (newFavorite) => {
      queryClient.setQueryData<FavoriteType[]>(["favorites"], (oldData = []) => [
        ...oldData,
        newFavorite,
      ]);
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const removeFromFavorites = useMutation({
    mutationFn: async () => {
      const favorite = favoritesData.find(
        (fav: FavoriteType) => fav.company === companyData?.id
      );
      if (!favorite) return;
      await deleteFavorites(favorite.id);
    },
    onSuccess: () => {
      queryClient.setQueryData<FavoriteType[]>(["favorites"], (oldData = []) =>
        oldData.filter((fav: FavoriteType) => fav.company !== companyData?.id)
      );
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const toggleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites.mutate();
    } else {
      addToFavorites.mutate();
    }
  };

  const { mutate, isPending } = useMutation({
    mutationKey: ["create-reservation"],
    mutationFn: () => createReservationApi(Number(companyData?.id)),

    onSuccess: (data) => {
      const reservationId = data?.data?.id;
      const status = data?.data?.status;
      const companyId = data?.data?.company?.id;

      if (!reservationId) {
        console.error("Ошибка: отсутствует идентификатор бронирования.");
        return;
      }

      const isLocalhost =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname.startsWith("127.") ||
          window.location.hostname.endsWith(".local"));

      const cookieOptions = {
        path: "/",
        expires: 7,
        ...(isLocalhost ? {} : { domain: ".clean.kg" }),
      };

      Cookies.set("reservationId", String(reservationId), cookieOptions);
      Cookies.set("status", status, cookieOptions);
      Cookies.set("companyId", String(companyId), cookieOptions);

      const protocol = window.location.protocol;
      const port = window.location.port ? `:${window.location.port}` : "";
      const hostParts = window.location.hostname.split(".");
      const hasSubdomain = isLocalhost ? false : hostParts.length > 2;
      const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

      const newUrl = hasSubdomain
        ? `${protocol}//${baseDomain}/${currentLocale}/reservation/service`
        : `/${currentLocale}/reservation/service`;

      if (hasSubdomain) {
        window.location.href = newUrl;
      } else {
        router.push(newUrl);
      }
    },

    onError: (error: AxiosError) => {
      if (error.response?.status === 401) {
        Cookies.remove("authToken");
        setIsVisibleLogin(true);
      }
    },
  });

  const isDisabled = isPending || isLeadsEnabled === false;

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

  useEffect(() => {
    return () => {
      if (closeTimerMobile.current !== null) {
        clearTimeout(closeTimerMobile.current);
      }
      if (closeTimerDesktop.current !== null) {
        clearTimeout(closeTimerDesktop.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const navHeight = 100;
      let foundActiveIndex = -1;

      NAVIGATION_COMPANY.forEach((nav, index) => {
        const section = document.getElementById(nav.link);
        if (section) {
          const { top } = section.getBoundingClientRect();
          if (top <= navHeight && top + section.offsetHeight > navHeight) {
            foundActiveIndex = index;
          }
        }
      });

      setActiveTab(foundActiveIndex);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    let lastScrollTop = 0;
    const threshold = 10;

    const onScroll = () => {
      const currentScroll = window.scrollY;

      if (Math.abs(currentScroll - lastScrollTop) < threshold) return;

      if (currentScroll > lastScrollTop && currentScroll > 80) {
        // скролл вниз
        setIsButtonVisible(false);
      } else {
        // скролл вверх
        setIsButtonVisible(true);
      }

      lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  return (
    <>
      <nav className="mt-5 mb-3 flex justify-between container" aria-label="Breadcrumb">
        {!companyData?.certified_company ? (
          <ul className="flex flex-row gap-3 laptop:hidden text-[#121212]">
            <button
              onClick={onNavigateMain}
              className="text-base text-black-400 font-norm flex items-center justify-center"
            >
              <span>{t("home")}</span>
              <Icon icon="/chevron-right.svg" width={12} height={12} />
            </button>
            <h1>{companyData?.name}</h1>
          </ul>
        ) : (
          <></>
        )}
        <button
          onClick={onNavigateMain}
          className="text-base text-black-400 font-norm hidden laptop:flex"
        >
          <Icon icon={"/left_icon.svg"} width={24} height={24} />
        </button>
        <button onClick={toggleFavorite} className="hidden laptop:flex">
          <Icon
            icon={
              isFavorite ? "/favorite_icon_active.svg" : "/favorite_icon.svg"
            }
            width={24}
            height={24}
          />
        </button>
      </nav>
      <div className="wrapper mx-auto laptop:px-0 mt-5 laptop:mt-0">
        <div className="rounded-t-[16px] laptop:rounded-none bg-white border border-[#E0DFDC] border-b-0 laptop:border-none">
          <div
            className={`relative flex items-center justify-start h-64 rounded-t-[16px] laptop:rounded-none overflow-visible`}
            style={{ backgroundColor: "#F2F2F2" }}
          >
            {/* Баннер через Next/Image: грузится сразу */}
            {!isCompanyLoading && (
              <Image
                src={companyData?.background_photo || "/preview_background_image.svg"}
                alt={companyData?.name ? `${companyData.name} — баннер` : "Баннер компании"}
                fill
                sizes="100vw"
                priority
                loading="eager"
                unoptimized
                className={`${companyData?.background_photo ? "object-cover" : "object-contain p-6"} z-0 tablet:rounded-none rounded-t-[16px]`}
              />
            )}

            {/* Плейсхолдер на время загрузки данных */}
            {isCompanyLoading && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}
            <button
              onClick={toggleFavorite}
              className="flex absolute top-6 right-6 laptop:hidden z-10"
            >
              <Icon
                icon={
                  isFavorite
                    ? "/favorite_icon_active.svg"
                    : "/favorite_icon.svg"
                }
                width={24}
                height={24}
              />
            </button>
            <div
              className="absolute left-8 bottom-0 translate-y-1/2 transform z-20 rounded-full w-[156px] h-[156px] tablet:max-h-[112px] tablet:max-w-[112px] border border-white bg-white flex justify-center items-center shadow-md"
            >
              {isCompanyLoading ? (
                <Skeleton circle width={156} height={156} />
              ) : (
                <Image
                  key={typeof companyData?.logo === "string" ? companyData.logo : "/preview_logo_image.png"}
                  width={156}
                  height={156}
                  src={companyData?.logo || "/preview_logo_image.png"}
                  alt={companyData?.name ? `${companyData.name} — логотип` : "Логотип компании"}
                  unoptimized
                  priority
                  loading="eager"
                  className="rounded-full object-cover max-w-[156px] max-h-[156px] tablet:max-h-[112px] tablet:max-w-[112px]"
                />
              )}
            </div>
          </div>
          <div className="py-6 px-8 laptop:mt-14">
            <div className="gap-6 flex-row flex justify-between laptop:hidden relative">
              <div className="ml-[170px]">
                <div
                  onMouseEnter={() => {
                    setIsSertifyModalOpenDesktop(true);
                    if (closeTimerDesktop.current !== null) {
                      clearTimeout(closeTimerDesktop.current);
                      closeTimerDesktop.current = null;
                    }
                  }}
                  onMouseLeave={() => {
                    closeTimerDesktop.current = window.setTimeout(() => setIsSertifyModalOpenDesktop(false), 300);
                  }}
                >
                  <Image
                    src="/sertify.svg"
                    alt="certify"
                    width={32}
                    height={32}
                    className={companyData?.certified_company ? "" : "grayscale opacity-70"}
                  />
                </div>

                <div
                  className={`absolute z-50 max-w-[300px] bg-white border border-gray-200 rounded-[10px] shadow-md overflow-y-auto p-3 transition-opacity duration-500 ${isSertifyModalOpenDesktop ? "opacity-100" : "opacity-0 pointer-events-none"
                    } ${companyData?.certified_company ? "top-[-8px] left-[209px]" : "top-4 left-[216px]"
                    }`}
                  onMouseEnter={() => {
                    setIsSertifyModalOpenDesktop(true);
                    if (closeTimerDesktop.current !== null) {
                      clearTimeout(closeTimerDesktop.current);
                      closeTimerDesktop.current = null;
                    }
                  }}
                  onMouseLeave={() => {
                    closeTimerDesktop.current = window.setTimeout(() => setIsSertifyModalOpenDesktop(false), 300);
                  }}
                >
                  {companyData?.certified_company ? (
                    <p>{t("companySertify")}</p>
                  ) : (
                    <p>
                      {t("forPassingSertify")}
                      <span className="block">
                        Telegram:
                        <a
                          href="https://t.me/clean_crm"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-100 ml-[5px]"
                        >
                          @clean_crm
                        </a>
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-5 relative">
                <PhoneNumbers companyData={companyData} />
                <div
                  onMouseEnter={() => {
                    if (isDisabled) {
                      setIsOrderTooltipOpenDesktop(true);
                      if (orderTooltipTimerDesktop.current !== null) {
                        clearTimeout(orderTooltipTimerDesktop.current);
                        orderTooltipTimerDesktop.current = null;
                      }
                    }
                  }}
                  onMouseLeave={() => {
                    if (isDisabled) {
                      orderTooltipTimerDesktop.current = window.setTimeout(
                        () => setIsOrderTooltipOpenDesktop(false),
                        300
                      );
                    }
                  }}
                >
                  <button
                    disabled={isDisabled}
                    onClick={() => mutate()}
                    className={`transition duration-300 text-base px-11 py-4 leading-[18px] border rounded-[188px] flex items-center gap-2 ${isDisabled
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-sky-100 hover:bg-sky-hover text-white"}
                    `}
                  >
                    <p>{t("orderCleaning")}</p>
                    <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
                  </button>
                </div>

                {/* Тултип для кнопки заказа (десктоп) */}
                <div
                  className={`absolute z-50 max-w-[300px] bg-white border border-gray-200 rounded-[10px] shadow-md overflow-y-auto p-3 transition-opacity duration-500 top-[65px] right-0 
                    ${isOrderTooltipOpenDesktop
                      ? "opacity-100"
                      : "opacity-0 pointer-events-none"
                    } 
                    ${!isDisabled ? "hidden" : ""}
                  `}
                  onMouseEnter={() => {
                    if (isDisabled) {
                      setIsOrderTooltipOpenDesktop(true);
                      if (orderTooltipTimerDesktop.current !== null) {
                        clearTimeout(orderTooltipTimerDesktop.current);
                        orderTooltipTimerDesktop.current = null;
                      }
                    }
                  }}
                  onMouseLeave={() => {
                    if (isDisabled) {
                      orderTooltipTimerDesktop.current = window.setTimeout(
                        () => setIsOrderTooltipOpenDesktop(false),
                        300
                      );
                    }
                  }}
                >
                  <p>
                    {t("connectAsAPartner")}{" "}
                    <a
                      href="https://t.me/clean_crm"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-100"
                    >
                      @clean_crm
                    </a>
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 relative">
                <h2 className="text-[32px] text-black-200 leading-[45px] font-medium">
                  {companyData?.name}
                </h2>
                  <div
                    onMouseEnter={() => {
                      setIsSertifyModalOpenMobile(true);
                      if (closeTimerMobile.current !== null) {
                        clearTimeout(closeTimerMobile.current);
                        closeTimerMobile.current = null;
                      }
                    }}
                    onMouseLeave={() => {
                      closeTimerMobile.current = window.setTimeout(() => setIsSertifyModalOpenMobile(false), 300);
                    }}
                    className="hidden items-center gap-2 laptop:flex">
                    <Image
                      src="/sertify.svg"
                      alt="certify"
                      width={32}
                      height={32}
                      className={companyData?.certified_company ? "" : "grayscale opacity-70"}
                    />
                  </div>
                <div
                  className={`absolute z-50 max-w-[300px] bg-white border border-gray-200 rounded-[10px] shadow-md overflow-y-auto p-3 transition-opacity duration-500 top-[46px] left-0 ${isSertifyModalOpenMobile ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  onMouseEnter={() => {
                    setIsSertifyModalOpenMobile(true);
                    if (closeTimerMobile.current !== null) {
                      clearTimeout(closeTimerMobile.current);
                      closeTimerMobile.current = null;
                    }
                  }}
                  onMouseLeave={() => {
                    closeTimerMobile.current = window.setTimeout(() => setIsSertifyModalOpenMobile(false), 300);
                  }}
                >
                  {companyData?.certified_company ? (
                    <p>{t("companySertify")}</p>
                  ) : (
                    <p>
                      {t("forPassingSertify")}
                      <span className="block">
                        Telegram:
                        <a
                          href="https://t.me/clean_crm"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-100 ml-[5px]"
                        >
                          @clean_crm
                        </a>
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <h4 className="text-lg laptop:text-base text-black-200 font-normal max-w-[350px] line-clamp-2">
                {typeof companyData?.[`description_${currentLocale}` as keyof DetailCompany] === 'string'
                  ? (companyData?.[`description_${currentLocale}` as keyof DetailCompany] as string)
                  : typeof companyData?.description_ky === 'string'
                    ? companyData?.description_ky
                    : ''}
              </h4>
              <p className="text-base text-gray-500 font-normal leading-[25px] opacity-30">
                {t("completedOrders")}:
                <span className="text-base text-black-100 px-2">0</span>
              </p>
              <span className="flex flex-row  items-center">
                {stars.map((star) => {
                  return (
                    <Icon
                      key={star}
                      icon="/star_feedback_in.svg"
                      width={16}
                      height={16}
                    />
                  );
                })}
                <p className="px-2 text-base font-normal text-gray-500">
                  0 {t("reviews")}
                </p>
              </span>
              <div className="flex flex-row justify-between items-center  laptop:flex-col laptop:justify-start laptop:items-start">
                <div className="flex justify-between flex-row laptop:flex-col w-full">
                  <div
                    className="text-base text-gray-700 font-normal flex items-center p-0 laptop:flex-row"
                  >
                    <Icon icon={"/location_icon.svg"} width={24} height={24} />
                    <p className="pl-2 pr-3 text-[#566470]">
                      {companyData?.address}
                    </p>
                    {/* <p className=" text-sky-100 hover:cursor-pointer">
                      {t("onTheMap")}
                    </p> */}
                  </div>
                  <div className="flex flex-row items-center justify-between gap-2 laptop:py-5 laptop:justify-start">
                    {updatedIcons.map((social, key) => {
                      return (
                        <button
                          onClick={() => router.push(`${social.link}`)}
                          disabled={
                            !social.active || !companyData?.certified_company
                          }
                          className={`rounded-full w-9 h-9  ${social.active && companyData?.certified_company
                            ? "bg-blue-300 hover:bg-sky-hover transition duration-300"
                            : "bg-black-100 opacity-50"
                            }  flex  items-center justify-center`}
                          key={key}
                        >
                          <Icon
                            icon={`/${social.icon}.svg`}
                            width={social.w}
                            height={social.h}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <PhoneNumbersMobile companyData={companyData} />
              </div>
            </div>
          </div>
        </div>
      </div >
      <div className="wrapper mx-auto laptop:px-0 sticky top-0 z-[15] mb-8">
        <nav className="py-6 px-8 border border-[#E0DFDC] laptop:rounded-none rounded-b-[16px] overflow-y-auto bg-white">
          <ul className="flex flex-row gap-3 justify-between snap-proximity snap-x">
            {NAVIGATION_COMPANY.map((nav, index) => (
              <li
                key={nav.id}
                className="text-base m-0 text-black-100 font-normal leading-5 py-1 flex-shrink-0 flex-grow-0 group cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(index);
                  const target = document.getElementById(nav.link);
                  if (target) {
                    const navHeight = 100;
                    const offsetTop = target.offsetTop - navHeight;
                    window.scrollTo({
                      top: offsetTop,
                    });
                  }
                }}
              >
                <a
                  className={`inline-block leading-[21px] transition duration-300 relative ${activeTab === index ? "font-semibold" : "font-normal"
                    } group-hover:font-semibold`}
                  href={"#" + nav.link}
                >
                  {nav[`name_${currentLocale}` as keyof NavigationItem] ??
                    nav.name_ky}
                  <span
                    className={`absolute laptop:bottom-[-30px] left-0 w-full laptop:h-[6px] bg-sky-300 rounded-full scale-0 transition-all duration-300 bottom-[-16px] h-[5px] ${activeTab === index ? "scale-100" : ""
                      } group-hover:scale-100`}
                  ></span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`hidden p-4 laptop:flex bottom-0 z-[31] fixed bg-white w-full items-center content-center
          transition-transform duration-300
          ${isButtonVisible ? "translate-y-0" : "translate-y-full"}
        `}
      >
        <div
          onMouseEnter={() => {
            if (isDisabled) {
              setIsOrderTooltipOpenMobile(true);
              if (orderTooltipTimerMobile.current !== null) {
                clearTimeout(orderTooltipTimerMobile.current);
                orderTooltipTimerMobile.current = null;
              }
            }
          }}
          onMouseLeave={() => {
            if (isDisabled) {
              orderTooltipTimerMobile.current = window.setTimeout(
                () => setIsOrderTooltipOpenMobile(false),
                300
              );
            }
          }}
          className="w-full relative"
        >
          <button
            disabled={isDisabled}
            onClick={() => mutate()}
            className={`w-full text-base leading-[18px] border justify-center rounded-[188px] py-[19px] flex items-center gap-2 transition duration-300
              ${isDisabled
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-sky-100 text-white hover:bg-sky-hover"}
            `}
          >
            <p>{t("orderCleaning")}</p>
            <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
          </button>

          {/* Тултип для фиксированной кнопки (мобильный) */}
          <div
            className={`absolute z-50 max-w-[300px] bg-white border border-gray-200 rounded-[10px] shadow-md overflow-y-auto p-3 transition-opacity duration-500 bottom-[75px] left-1/4
              ${isOrderTooltipOpenMobile ? "opacity-100" : "opacity-0 pointer-events-none"}
              ${!isDisabled ? "hidden" : ""}
            `}
            onMouseEnter={() => {
              if (isDisabled) {
                setIsOrderTooltipOpenMobile(true);
                if (orderTooltipTimerMobile.current !== null) {
                  clearTimeout(orderTooltipTimerMobile.current);
                  orderTooltipTimerMobile.current = null;
                }
              }
            }}
            onMouseLeave={() => {
              if (isDisabled) {
                orderTooltipTimerMobile.current = window.setTimeout(
                  () => setIsOrderTooltipOpenMobile(false),
                  300
                );
              }
            }}
          >
            <p>
              {t("connectAsAPartner")}{" "}
              <a
                href="https://t.me/clean_crm"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-100"
              >
                @clean_crm
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}