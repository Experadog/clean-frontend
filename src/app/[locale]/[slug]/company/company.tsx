"use client";

import { api } from "@/app/axios";
import Footer from "@/components/Footer/Footer";
import Login from "@/components/Login/Login";
import OTP from "@/components/OTP";
import Registration from "@/components/Registration/Registration";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import type { StaticImageData } from "next/image";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  getCategoriesCompany,
  getEmployersCompany,
  getFaqsCompany,
  getGalleryCompany,
  getServicesCompany,
  getWorkTimesCompany,
} from "../api/api";
import Employers from "../employers/employers";
import Faqs from "../faqs/Faqs";
import Gallery from "../galerry/Gallery";
import Services from "../services/services";
import Tools from "../tools/tools";
import type {
  CategoryType,
  DetailCompany,
  FavoriteType,
  ServiceItemType,
  SocialNetwork,
} from "../types";
import WorkTimes from "../work-times/work-times";
import CompanyComponent from "./companyComponent";

// Плейсхолдеры лежат в /public
const DEFAULT_LOGO = "/preview_logo_image.png";
const DEFAULT_BANNER = "/preview_background_image.svg";

function absolutizeMedia(input?: string | StaticImageData | null): string {
  const raw = !input ? "" : typeof input === "string" ? input : input.src;
  if (!raw) return DEFAULT_LOGO;

  try {
    // Абсолютный URL уже?
    const u = new URL(raw);
    if (u.protocol === "http:") u.protocol = "https:";
    return u.toString();
  } catch {
    // Относительный — собираем относительно API
    try {
      const base = (process.env.NEXT_PUBLIC_API_URL || "https://api.v1.clean.kg/api/v1").replace(/\/$/, "");
      const u = new URL(raw.replace(/^\/+/, "/"), base + "/");
      if (u.protocol === "http:") u.protocol = "https:";
      return u.toString();
    } catch {
      return DEFAULT_LOGO;
    }
  }
}

function PreloadImages({ logo, banner }: { logo?: string; banner?: string }) {
  if (!logo && !banner) return null;
  // Невидимо прогреваем сеть: priority + eager
  return (
    <div style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} aria-hidden="true">
      {logo ? (
        <Image
          src={logo}
          alt=""
          width={1}
          height={1}
          priority
          loading="eager"
          unoptimized
        />
      ) : null}
      {banner ? (
        <Image
          src={banner}
          alt=""
          width={1}
          height={1}
          priority
          loading="eager"
          unoptimized
        />
      ) : null}
    </div>
  );
}

export type Props = { slug: string; initialCompany?: DetailCompany };

export default function Company({ slug, initialCompany }: Props) {
  const [isVisiblelLogin, setIsVisibleLogin] = useState(false);
  const [isVisibleRegister, setIsVisibleRegisters] = useState(false);
  const [isVisibleOpt, setIsVisibleOpt] = useState(false);
  const [servicesByCategory, setServicesByCategory] = useState<Record<number, ServiceItemType[]>>({});

  const token = typeof window !== "undefined" ? Cookies.get("access_token") : null;

  // Основной запрос компании
  const {
    data: companyDataRaw,
    isLoading: isCompanyLoading,
  } = useQuery<DetailCompany | undefined>({
    queryKey: ["company", slug],
    queryFn: () => api.get(`/companies/${slug}/`).then((res) => res.data as DetailCompany),
    staleTime: 60_000,
    enabled: !!slug,
    initialData: initialCompany,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  // Нормализуем медиа и фиксируем типы
  const companyData: DetailCompany | undefined = useMemo(() => {
    if (!companyDataRaw) return undefined;
    return {
      ...companyDataRaw,
      logo: absolutizeMedia(companyDataRaw.logo) || DEFAULT_LOGO,
      background_photo: absolutizeMedia(companyDataRaw.background_photo) || DEFAULT_BANNER,
    };
  }, [companyDataRaw]);

  // Соцсети
  const { data: socialData } = useQuery<SocialNetwork[]>({
    queryKey: ["social-networks", companyData?.id],
    queryFn: () =>
      api
        .get(`/companies/${companyData?.id}/social-networks/`)
        .then((res) => res.data.results as SocialNetwork[]),
    enabled: !!companyData?.id,
  });

  // Категории компании
  const { data: categoriesData } = useQuery({
    queryKey: ["categories", companyData?.id],
    queryFn: () => getCategoriesCompany(companyData!.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  // Подтягиваем услуги для каждой категории компании
  useEffect(() => {
    const fetchAllServices = async () => {
      if (!companyData?.id || !categoriesData?.results?.length) return;

      const servicesMap: Record<number, ServiceItemType[]> = {};
      await Promise.all(
        categoriesData.results.map(async (category: CategoryType) => {
          try {
            const response = await getServicesCompany(companyData.id, category.id);
            servicesMap[category.id] = response.data.results as ServiceItemType[];
          } catch (err) {
            console.error("Ошибка при получении услуг для категории", category.id, err);
            servicesMap[category.id] = [];
          }
        })
      );
      setServicesByCategory(servicesMap);
    };

    fetchAllServices();
  }, [companyData?.id, categoriesData]);

  // Остальные блоки
  const { data: galleryData } = useQuery({
    queryKey: ["gallery-company", companyData?.id],
    queryFn: () => getGalleryCompany(companyData!.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: employersData } = useQuery({
    queryKey: ["employers", companyData?.id],
    queryFn: () => getEmployersCompany(companyData!.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: workTimesData } = useQuery({
    queryKey: ["work-times", companyData?.id],
    queryFn: () => getWorkTimesCompany(companyData!.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: faqsData } = useQuery({
    queryKey: ["fags", companyData?.id],
    queryFn: () => getFaqsCompany(companyData!.id),
    select: (data) => data.data,
    enabled: !!companyData?.id,
  });

  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites", token],
    queryFn: async () => {
      if (!token) return [];
      const response = await api.get("/favorites/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.results as FavoriteType[];
    },
    enabled: Boolean(token),
    initialData: [],
    retry: false,
  });

  return (
    <>
      {companyData && (
        <PreloadImages
          logo={typeof companyData.logo === "string" ? companyData.logo : undefined}
          banner={typeof companyData.background_photo === "string" ? companyData.background_photo : undefined}
        />
      )}
      {/* Лёгкий плейсхолдер, чтобы не рендерить компонент без данных */}
      {!companyData ? (
        <div className="container mx-auto py-10">
          <div className="animate-pulse grid gap-4">
            <div className="h-40 rounded-xl bg-gray-100" />
            <div className="h-6 w-2/3 rounded bg-gray-100" />
            <div className="h-6 w-1/2 rounded bg-gray-100" />
          </div>
        </div>
      ) : (
        <CompanyComponent
          key={companyData.id ?? slug}
          companyData={companyData}
          favoritesData={favoritesData}
          isCompanyLoading={!!isCompanyLoading}
          socialData={socialData || []}
          setIsVisibleLogin={setIsVisibleLogin}
        />
      )}

      <Services servicesData={servicesByCategory} categoriesData={categoriesData?.results} />
      <Gallery galleryData={galleryData?.results} />
      <Tools tools={companyData?.equipment} />
      <Employers employersData={employersData?.results} />
      <WorkTimes workTimesData={workTimesData?.results} />
      <Faqs faqsData={faqsData?.results} />

      <Footer />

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