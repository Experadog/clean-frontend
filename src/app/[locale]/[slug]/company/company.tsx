"use client";
import { api } from "@/app/axios";
import Footer from "@/components/Footer/Footer";
import Login from "@/components/Login/Login";
import OTP from "@/components/OTP";
import Registration from "@/components/Registration/Registration";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Head from "next/head";
import { useEffect, useState } from "react";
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
import { CategoryType, FavoriteType, ServiceItemType } from "../types";
import WorkTimes from "../work-times/work-times";
import CompanyComponent from "./companyComponent";

export default function Company({ slug }: { slug: string }) {
  const t = useTranslations();
  const { city } = useReservationContext();
  const currentLocale = useLocale();
  const [isVisiblelLogin, setIsVisibleLogin] = useState(false);
  const [isVisibleRegister, setIsVisibleRegisters] = useState(false);
  const [isVisibleOpt, setIsVisibleOpt] = useState(false);
  const [servicesByCategory, setServicesByCategory] = useState<{
    [key: number]: ServiceItemType[];
  }>({});

  const token =
    // typeof window !== "undefined" ? localStorage.getItem("access") : null;
    typeof window !== "undefined" ? Cookies.get("access_token") : null;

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

  useEffect(() => {
    const fetchAllServices = async () => {
      if (!companyData?.id || !categoriesData?.results?.length) return;

      const servicesMap: { [key: number]: ServiceItemType[] } = {};

      await Promise.all(
        categoriesData.results.map(async (category: CategoryType) => {
          try {
            const response = await getServicesCompany(
              companyData.id,
              category.id
            );
            servicesMap[category.id] = response.data.results;
          } catch (err) {
            console.error(
              "Ошибка при получении услуг для категории",
              category.id,
              err
            );
            servicesMap[category.id] = [];
          }
        })
      );

      setServicesByCategory(servicesMap);
    };

    fetchAllServices();
  }, [companyData?.id, categoriesData]);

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
    enabled: Boolean(token),
  });

  // const { data: userData } = useQuery({
  //   queryKey: ["user-me"],
  //   queryFn: getUserApi,
  //   select: (data) => data.data,
  // });

  const cityName = city?.name || t("defaultCity");
  const pageTitle = t("companyPageTitle", { city: cityName })
  const pageDescription = t("companyPageDescription", { city: cityName })

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta
          property="og:description"
          content={`${pageDescription}`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={currentLocale} />
        <meta name="robots" content="index, follow" />
      </Head>
      <CompanyComponent
        companyData={companyData}
        favoritesData={favoritesData}
        isCompanyLoading={isCompanyLoading}
        socialData={socialData}
        setIsVisibleLogin={setIsVisibleLogin}
      />

      <Services
        servicesData={servicesByCategory}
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
