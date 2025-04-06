/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";
import { useRouter } from "@/i18n/routing";
import Registration from "@/components/Registration/Registration";
import Login from "@/components/Login/Login";
import OTP from "@/components/OTP";
import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/app/axios";
import {
  createReservationApi,
  getCategoriesCompany,
  getEmployersCompany,
  getFaqsCompany,
  getGalleryCompany,
  getServicesCompany,
  getWorkTimesCompany,
} from "../api/api";
import {
  NAVIGATION_COMPANY,
  NavigationItem,
  SOCIAL_NETWORK_ALL,
  SocialData,
} from "../utils";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import Services from "../services/services";
import Tools from "../tools/tools";
import WorkTimes from "../work-times/work-times";
import Employers from "../employers/employers";
import Faqs from "../faqs/Faqs";
import Footer from "@/components/Footer/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Gallery from "../galerry/Gallery";
import { createFavorites, deleteFavorites } from "../../account/api/api";
// import Cookies from "js-cookie";

type FavoriteType = {
  id: number;
  company: number; // ID компании, которая в избранном
};

export default function Company({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const params = useParams();
  const currentLocale = params.locale as string;
  const t = useTranslations();
  const router = useRouter();
  const [isVisiblelLogin, setIsVisibleLogin] = useState(false);
  const [isVisibleRegister, setIsVisibleRegisters] = useState(false);
  const [isVisibleOpt, setIsVisibleOpt] = useState(false);
  const [activeTab, setActiveTab] = useState<number>(-1);
  const [stars] = useState([1, 2, 3, 4, 5]);
  const [showNumber, setShowNumber] = useState(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("access") : null;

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

  const { data: companyData, isLoading: isCompanyLoading } = useQuery({
    queryKey: ["company", slug],
    queryFn: () => api.get(`/companies/${slug}/`).then((res) => res.data),
    staleTime: 60 * 1000,
    enabled: !!slug,
  });

  const { data: socialData } = useQuery({
    queryKey: ["social-networks", companyData?.id],
    queryFn: () =>
      api
        .get(`/companies/${companyData?.id}/social-networks/`)
        .then((res) => res.data.results),
    enabled: !!companyData?.id,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories", companyData?.id],
    queryFn: () => getCategoriesCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: servicesData } = useQuery({
    queryKey: ["services-company", companyData?.id],
    queryFn: () => getServicesCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: galleryData } = useQuery({
    queryKey: ["gallery-company", companyData?.id],
    queryFn: () => getGalleryCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: employersData } = useQuery({
    queryKey: ["employers", companyData?.id],
    queryFn: () => getEmployersCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: workTimesData } = useQuery({
    queryKey: ["work-times", companyData?.id],
    queryFn: () => getWorkTimesCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: faqsData } = useQuery({
    queryKey: ["fags"],
    queryFn: () => getFaqsCompany(companyData?.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!token) return [];
      const response = await api.get("/favorites/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.results;
    },
    enabled: Boolean(token), // Безопасная проверка
  });

  // Проверяем, находится ли компания в избранном
  const isFavorite = favoritesData.some(
    (fav: any) => fav.company === companyData?.id
  );

  // Мутации
  const addToFavorites = useMutation({
    mutationFn: async () => {
      const response = await createFavorites(companyData?.id);
      return response.data;
    },
    onSuccess: (newFavorite) => {
      // Обновляем данные для запроса "favorites" с новым элементом
      queryClient.setQueryData(["favorites"], (oldData: any = []) => [
        ...oldData,
        newFavorite,
      ]);
      // Инвалидация запроса после добавления нового избранного
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const removeFromFavorites = useMutation({
    mutationFn: async () => {
      const favorite = favoritesData.find(
        (fav: { company: number }) => fav.company === companyData?.id
      );
      if (!favorite) return;
      await deleteFavorites(favorite.id);
    },
    onSuccess: () => {
      // Обновляем данные для запроса "favorites" после удаления
      queryClient.setQueryData(["favorites"], (oldData: any = []) =>
        oldData.filter((fav: any) => fav.company !== companyData?.id)
      );
      // Инвалидация запроса после удаления из избранного
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  // Тоггл избранного
  const toggleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites.mutate();
    } else {
      addToFavorites.mutate();
    }
  };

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

  const { mutate, isPending } = useMutation({
    mutationKey: ["create-reservation"],
    mutationFn: () => createReservationApi(Number(companyData?.id)),
    onSuccess: (data) => {
      if (!data?.data?.id) {
        console.error("Ошибка: отсутствует идентификатор бронирования.");
        return;
      }

      const reservationId = data.data.id;
      const status = data.data.status;
      const companyId = data?.data?.company?.id;

      localStorage.setItem("reservationId", reservationId);
      localStorage.setItem("status", status);
      localStorage.setItem("companyId", companyId);
      // Cookies.set("reservationId", reservationId, { domain: ".clean.kg" });
      // Cookies.set("status", status, { domain: ".clean.kg" });
      // Cookies.set("companyId", companyId, { domain: ".clean.kg" });

      router.push(`reservation/service`);
      // const newUrl = `https://front.clean.kg/${currentLocale}/reservation/service`;

      setTimeout(() => {
        // window.location.replace(newUrl);
      }, 200);
    },
    onError: (error: AxiosError) => {
      if (error.response?.status === 401) {
        localStorage.removeItem("authToken");
        setIsVisibleLogin(true);
      }
    },
  });

  const handleClick = () => {
    if (companyData?.certified_company) {
      setShowNumber((prev) => !prev);
    }
  };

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
      <nav className="mt-5 mb-3 flex justify-between container">
        {!companyData?.certified_company ? (
          <ul className="flex flex-row gap-3 mobile:hidden text-[#121212]">
            <button
              onClick={onNavigateMain}
              className="text-base text-black-400 font-norm flex items-center justify-center"
            >
              <span>{t("home")}</span>
              <Icon icon="/chevron-right.svg" width={12} height={12} />
            </button>
            <li>{companyData?.name}</li>
          </ul>
        ) : (
          <></>
        )}
        <button
          onClick={onNavigateMain}
          className="text-base text-black-400 font-norm hidden mobile:flex"
        >
          <Icon icon={"/left_icon.svg"} width={24} height={24} />
        </button>
        <button onClick={toggleFavorite} className="hidden mobile:flex">
          <Icon
            icon={
              isFavorite ? "/favorite_icon_active.svg" : "/favorite_icon.svg"
            }
            width={24}
            height={24}
          />
        </button>
      </nav>
      <div className="wrapper mx-auto mobile:px-0 mt-5 mobile:mt-0">
        <div className="rounded-t-[16px] mobile:rounded-none bg-white border border-[#E0DFDC] border-b-0 mobile:border-none">
          <div
            className={`relative bg-cover bg-center flex items-center justify-start h-64 rounded-t-[16px] mobile:rounded-none ${
              isCompanyLoading ? "bg-gray-200 animate-pulse" : ""
            }`}
            style={{
              backgroundImage: isCompanyLoading
                ? "none"
                : `url(${
                    companyData?.background_photo ||
                    "/preview_background_image.svg"
                  })`,
              backgroundSize: companyData?.background_photo
                ? "cover"
                : "63px 63px", // Или 'cover', 'auto', '100% 100%', '50%'
              backgroundRepeat: "no-repeat",
              backgroundColor: "#F2F2F2",
            }}
          >
            <button onClick={toggleFavorite} className="flex absolute top-6 right-6 mobile:hidden">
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
            <div className="rounded-full mx-8 w-[156px] h-[156px] border border-white bg-white absolute top-[67%] flex justify-center items-center">
              {isCompanyLoading ? (
                <Skeleton circle width={156} height={156} />
              ) : (
                <Image
                  width={156}
                  height={156}
                  src={companyData?.logo || "/preview_logo_image.png"}
                  alt="logo"
                  unoptimized
                  className="rounded-full object-fill"
                  loading="lazy"
                />
              )}
            </div>
          </div>
          <div className="py-6 px-8 mobile:mt-14">
            <div className="gap-6 flex-row flex justify-end mobile:hidden">
              {companyData?.certified_company && (
                <div className="flex items-center gap-2 laptop:hidden">
                  <Image
                    src="/sertify.svg"
                    alt="certify"
                    width={32}
                    height={32}
                  />
                  <p className="text-sm font-normal">
                    Сертифицированная компания
                  </p>
                </div>
              )}

              <button
                onClick={handleClick}
                className="border ml-[60px] text-base px-5 py-4 tablet:py-[18x] mobile:py-[18px] border-gray-900 rounded-[188px] bg-white text-gray-800 hover:bg-gray-75 transition duration-300 numeric"
              >
                {showNumber ? (
                  <span className="flex items-center gap-2">
                    +{companyData?.phone}
                    <Icon icon="/phoneCompanyIcon.svg" width={24} height={24} />
                  </span>
                ) : (
                  <span>{t("showNumber")}</span>
                )}
              </button>
              <button
                disabled={isPending}
                onClick={() => mutate()}
                className="bg-sky-100 hover:bg-sky-hover transition duration-300 text-base px-11 py-4 leading-[18px] text-white border rounded-[188px] flex items-center gap-2"
              >
                <p>{t("orderCleaning")}</p>
                <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-[32px] text-black-200 leading-[45px] font-medium">
                {companyData?.name}
              </h2>
              {companyData?.certified_company && (
                <div className="hidden items-center gap-2 laptop:flex">
                  <Image
                    src="/sertify.svg"
                    alt="certify"
                    width={32}
                    height={32}
                  />
                  <p className="text-sm font-normal">
                    Сертифицированная компания
                  </p>
                </div>
              )}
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
              <div className="flex flex-row justify-between items-center  mobile:flex-col mobile:justify-start mobile:items-start">
                <div className="flex justify-between flex-row mobile:flex-col w-full">
                  <div
                    className="text-base  
                 text-gray-700 font-normal flex items-center p-0 mobile: flex-row"
                  >
                    <Icon icon={"/location_icon.svg"} width={24} height={24} />
                    <p className="pl-2 pr-3 text-[#566470]">
                      {companyData?.address}
                    </p>
                    <p className=" text-sky-100 hover:cursor-pointer">
                      {t("onTheMap")}
                    </p>
                  </div>
                  <div className="flex flex-row items-center justify-between gap-2 mobile:py-5 mobile:justify-start">
                    {updatedIcons.map((social, key) => {
                      return (
                        <button
                          onClick={() => router.push(`${social.link}`)}
                          disabled={
                            !social.active || !companyData?.certified_company
                          }
                          className={`rounded-full w-9 h-9  ${
                            social.active && companyData?.certified_company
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
                <button
                  onClick={handleClick}
                  className="w-full hidden mobile:flex justify-center rounded-[188px] border py-3 text-base text-gray-800 leading-[18px] hover:bg-gray-75 transition duration-300 numeric"
                >
                  {showNumber ? (
                    <span className="flex items-center gap-2">
                      +{companyData?.phone}
                      <Icon
                        icon="/phoneCompanyIcon.svg"
                        width={24}
                        height={24}
                      />
                    </span>
                  ) : (
                    <span>{t("showNumber")}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="wrapper mx-auto mobile:px-0 sticky top-0 z-10 mb-8">
        <nav className="py-6 px-8 border border-[#E0DFDC] mobile:rounded-none rounded-b-[16px] overflow-y-auto bg-white">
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
                  className={`inline-block leading-[21px] transition duration-300 relative ${
                    activeTab === index ? "font-semibold" : "font-normal"
                  } group-hover:font-semibold`}
                  href={"#" + nav.link}
                >
                  {nav[`name_${currentLocale}` as keyof NavigationItem] ??
                    nav.name_ru}
                  <span
                    className={`absolute tablet:bottom-[-30px] left-0 w-full tablet:h-[6px] bg-sky-300 rounded-full scale-0 transition-all duration-300 bottom-[-16px] h-[5px] ${
                      activeTab === index ? "scale-100" : ""
                    } group-hover:scale-100`}
                  ></span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrapper mx-auto mobile:px-0">
        <div className="hidden p-4 mobile:flex bottom-0 z-10 fixed bg-white w-full items-center content-center">
          <button
            onClick={() => mutate()}
            className="bg-sky-100 w-full text-base leading-[18px] text-white border justify-center rounded-[188px] py-[19px] flex items-center gap-2 hover:bg-sky-hover transition duration-300"
          >
            <p>{t("orderCleaning")}</p>
            <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
          </button>
        </div>
      </div>

      <Services
        servicesData={servicesData?.results}
        categoriesData={categoriesData?.results}
      />
      <Gallery galleryData={galleryData?.results} />
      <Tools tools={companyData?.equipment} />
      <Employers employersData={employersData?.results} />
      <WorkTimes workTimesData={workTimesData?.results} />
      <Faqs faqsData={faqsData?.results} />

      <Footer></Footer>
      <Registration
        isVisible={isVisibleRegister}
        setIsVisible={setIsVisibleRegisters}
        setOtp={setIsVisibleOpt}
      />
      <Login
        loginModal={isVisiblelLogin}
        setLoginModal={setIsVisibleLogin}
        setOtpModal={setIsVisibleOpt}
        setRegistrationModal={setIsVisibleRegisters}
      />
      <OTP setOtpModal={setIsVisibleOpt} otpModal={isVisibleOpt} />
    </>
  );
}
