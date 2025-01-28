"use client";
import React, { useState, useMemo } from "react";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";
import { useRouter } from "@/i18n/routing";
import { Link } from "@/i18n/routing";

import DEFAULT_IMAGE_BACKGROUND from "../../../../../public/preview_background_image.svg";
import DEFAULT_LOGO_IMAGE from ".././../../../../public/preview_logo_image.png";
import Registration from "@/components/Registration/Registration";
import Login from "@/components/Login/Login";
import OTP from "@/components/OTP";
import { AxiosError } from "axios";

import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/app/axios";
import { createReservationApi } from "../api/api";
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

export default function Company({ slug }: { slug: string }) {
    const params = useParams();
    const currentLocale = params.locale as string;
    const t = useTranslations();
    const router = useRouter();
    const [isVisibleLogin, setIsVisibleLogin] = useState(false);
    const [isVisibleRegister, setIsVisibleRegisters] = useState(false);
    const [isVisibleOpt, setIsVisibleOpt] = useState(false);
    const [stars] = useState([1, 2, 3, 4, 5]);

    const { data } = useQuery({
        queryKey: ["company-id"],
        queryFn: () => api.get(`/companies/${slug}/`),
    });
    // Fetch company details
    const { data: companyData, isLoading: isCompanyLoading } = useQuery({
        queryKey: ["company", slug],
        queryFn: () => api.get(`/companies/${slug}/`).then((res) => res.data),
        staleTime: 60 * 1000,
    });

    // Fetch social networks
    const { data: socialData } = useQuery({
        queryKey: ["social-networks", companyData?.id],
        queryFn: () =>
            companyData
                ? api
                      .get(`/companies/${companyData.id}/social-networks/`)
                      .then((res) => res.data.results)
                : [],
        enabled: !!companyData?.id,
    });

    const updatedIcons = useMemo(() => {
        return SOCIAL_NETWORK_ALL.map((item) => {
            const apiItem = socialData?.find(
                (api: SocialData) => api.social_network === item.icon
            );

            return {
                ...item,
                link: apiItem ? apiItem.link : null,
                active: !!apiItem,
            };
        });
    }, [socialData]);

    // Create reservation mutation
    const { mutate, isPending } = useMutation({
        mutationKey: ["create-reservation"],
        mutationFn: () => createReservationApi(Number(companyData?.id)),
        onSuccess: (data) => {
            router.push("/reservation/services");
            localStorage.setItem("reservationId", data?.data.id);
            localStorage.setItem("status", data?.data?.status);
            localStorage.setItem("companyId", JSON.stringify(companyData?.id));
        },
        onError: (error: AxiosError) => {
            if (error.response?.status === 401) {
                localStorage.removeItem("authToken");
                setIsVisibleLogin(true);
            }
        },
    });

    return (
        <>
            <div className="wrapper mx-auto">
                <nav className="my-5 flex justify-between">
                    <ul className="flex flex-row gap-3 mobile:hidden text-[#121212]">
                        <Link
                            href="/"
                            className="text-base text-black-400 font-norm flex items-center justify-center"
                        >
                            <span>{t("home")}</span>
                            <Icon
                                icon="/chevron-right.svg"
                                width={12}
                                height={12}
                            />
                        </Link>
                        <li>{companyData?.name}</li>
                    </ul>
                    <Link
                        href="/"
                        className="text-base text-black-400 font-norm hidden mobile:flex"
                    >
                        <Icon icon="/left_icon.svg" width={24} height={24} />
                    </Link>
                    <button className="hidden mobile:flex">
                        <Icon
                            icon="/favorite_icon.svg"
                            width={24}
                            height={24}
                        />
                    </button>
                </nav>
            </div>
            <div className="wrapper mx-auto mobile:px-0">
                <div className="rounded-t-[16px] bg-white border border-[#E0DFDC] border-b-0">
                    <div
                        className={`relative bg-cover bg-center flex items-center justify-start h-64 rounded-t-[16px] ${
                            isCompanyLoading ? "bg-gray-200 animate-pulse" : ""
                        }`}
                        style={{
                            backgroundImage: isCompanyLoading
                                ? "none"
                                : `url(${
                                      companyData?.background_photo ||
                                      DEFAULT_IMAGE_BACKGROUND
                                  })`,
                        }}
                    >
                        {isCompanyLoading && (
                            <Skeleton
                                height="100%"
                                width="100%"
                                className="absolute top-0 left-0 rounded-t-[16px]"
                            />
                        )}

                        {/* Логотип */}
                        <div className="rounded-full mx-8 w-[156px] h-[156px] border border-white bg-white absolute top-[67%] flex justify-center items-center">
                            {isCompanyLoading ? (
                                <Skeleton circle width={156} height={156} />
                            ) : (
                                <Image
                                    width={156}
                                    height={156}
                                    src={
                                        companyData?.logo || DEFAULT_LOGO_IMAGE
                                    }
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
                            <button className="border text-base px-5 py-4 tablet:py-[18x] mobile:py-[18px] border-gray-900 rounded-[188px] bg-white text-gray-800 hover:bg-gray-75 transition duration-300">
                                {t("showNumber")}
                            </button>
                            <button
                                disabled={isPending}
                                onClick={() => mutate()}
                                className="bg-sky-100 hover:bg-sky-hover transition duration-300 text-base px-11 py-4 leading-[18px] text-white border rounded-[188px] flex items-center gap-2"
                            >
                                <p>{t("orderCleaning")}</p>
                                <Icon
                                    icon="/order_clear_icon.svg"
                                    width={24}
                                    height={24}
                                />
                            </button>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h2 className="text-[32px] text-black-200 leading-[45px] font-medium">
                                {companyData?.name}
                            </h2>

                            <p className="text-base text-gray-500 font-normal leading-[25px]">
                                {t("completedOrders")}:
                                <span className="text-base text-black-100 px-2">
                                    22
                                </span>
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
                                <div className="flex justify-between flex-row mobile:flex-col  w-full">
                                    <div
                                        className="text-base  
                 text-gray-700 font-normal flex items-center p-0 mobile: flex-row"
                                    >
                                        <Icon
                                            icon="/location_icon.svg"
                                            width={24}
                                            height={24}
                                        />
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
                                                    onClick={() =>
                                                        router.push(
                                                            `${social.link}`
                                                        )
                                                    }
                                                    disabled={!social.active}
                                                    className={`rounded-full w-9 h-9  ${
                                                        social.active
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
                                <button className="w-full hidden mobile:flex justify-center rounded-[188px] border py-3 text-base text-gray-800 leading-[18px] hover:bg-gray-75 transition duration-300">
                                    {t("showNumber")}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="wrapper mx-auto mobile:px-0 sticky top-0 z-50 mb-8">
                <nav className="py-6 border border-[#E0DFDC] mobile:rounded-none rounded-b-[16px] overflow-y-auto bg-white">
                    <ul className="flex flex-row justify-between snap-proximity snap-x">
                        {NAVIGATION_COMPANY.map((nav) => (
                            <li
                                key={nav.id}
                                className="text-base m-0 text-black-100 font-normal leading-5 px-3 py-1 flex-shrink-0 flex-grow-0 group"
                            >
                                <a
                                    className="inline-block group-hover:font-semibold leading-[21px] transition duration-300 relative"
                                    href={"#" + nav.link}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        const target = document.getElementById(
                                            nav.link
                                        );
                                        if (target) {
                                            const navHeight = 100;
                                            const offsetTop =
                                                target.offsetTop - navHeight;
                                            window.scrollTo({
                                                top: offsetTop,
                                            });
                                        }
                                    }}
                                >
                                    {nav[
                                        `name_${currentLocale}` as keyof NavigationItem
                                    ] ?? nav.name_ru}
                                    <span className="absolute tablet:bottom-[-30px] left-0 w-full tablet:h-[6px] bg-sky-300 rounded-full scale-0 transition-all duration-300 group-hover:scale-100 bottom-[-16px] h-[5px]"></span>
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
                        <Icon
                            icon={"/order_clear_icon.svg"}
                            width={24}
                            height={24}
                        />
                    </button>
                </div>
            </div>

            <Services companyId={Number(data?.data.id)} />
            {/* <Gallery companyId={Number(data?.data.id)} /> */}
            <Tools tools={data?.data.equipment} />
            <WorkTimes companyId={Number(data?.data.id)} />
            <Employers companyId={Number(data?.data.id)} />
            <Faqs companyId={Number(data?.data.id)} />
            <Footer></Footer>
            <Registration
                isVisible={isVisibleRegister}
                setIsVisible={setIsVisibleRegisters}
                setOtp={setIsVisibleOpt}
            />
            <Login
                loginModal={isVisibleLogin}
                setLoginModal={setIsVisibleLogin}
                setOtpModal={setIsVisibleOpt}
                setRegistrationModal={setIsVisibleRegisters}
            />
            <OTP setOtpModal={setIsVisibleOpt} otpModal={isVisibleOpt} />
        </>
    );
}
