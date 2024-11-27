"use client";
import React, { useEffect, useState } from "react";
import { api } from "../axios";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";
import { NAVIGATION_COMPANY, activeSocials } from "./utils";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { DetailCompany, SocialNetwork } from "./types";
import Services from "./services/services";
import Tools from "./tools/tools";
import DEFAULT_BACKGROUND from "../../../public/DEFAULT_BACKGROUND.png";
import WorkTimes from "./work-times/work-times";
import Employers from "./employers/employers";
import Faqs from "./faqs/page";

export default function Company() {
  const searchParams = useSearchParams();
  const companyId = Number(searchParams.get("companyId"));
  const router = useRouter();

  const [detailCompany, setCompany] = useState<DetailCompany>();
  const [social_network, setNetWork] = useState<SocialNetwork[]>([]);

  useEffect(() => {
    api.get(`/companies/${companyId}/`).then((res) => {
      setCompany(res.data);
    });
  }, [companyId]);

  useEffect(() => {
    api.get(`/companies/${companyId}/social-networks/`).then((res) => {
      setNetWork(res.data.results);
    });
  }, [companyId]);

  const [stars] = useState([1, 2, 3, 4, 5]);

  return (
    <>
      <div className="container mx-auto">
        <nav className="my-5 flex justify-between">
          <ul className="flex flex-row gap-3 mobile:hidden">
            <Link
              href={"/"}
              className="text-base text-black-400 font-norm flex items-center justify-center"
            >
              <span>Главный</span>
              <Icon icon={"/chevron-right.svg"} width={12} height={12} />
            </Link>
            <li>{detailCompany?.name}</li>
          </ul>
          <Link
            href={"/"}
            className="text-base text-black-400 font-norm hidden mobile:flex"
          >
            <Icon icon={"/left_icon.svg"} width={24} height={24} />
          </Link>
          <button className="hidden mobile:flex">
            <Icon icon={"/favorite_icon.svg"} width={24} height={24} />
          </button>
        </nav>
      </div>
      <div className="wrapper mx-auto mobile:px-0">
        <div className="rounded-t-[16px] bg-white ">
          <div
            className="relative bg-contain flex items-center justify-start mobile:h-[299px] rounded-t-[16px] mobile:rounded-none"
            style={{
              backgroundImage: `url(${
                detailCompany?.background_photo || DEFAULT_BACKGROUND
              })`,
              height: 255,
              width: "auto",
            }}
          >
            <div className="rounded-full w-[156px] h-[156px] border-[4px] border-white bg-white absolute mx-5 top-[67%] flex justify-center items-center">
              <Image
                width={156}
                height={156}
                src={detailCompany?.logo as never}
                alt="logo"
                unoptimized
                className="rounded-full"
                loading="lazy"
              />
            </div>
          </div>
          <div className="p-8 mobile:mt-14">
            <div className="gap-2 flex-row flex justify-end mobile:hidden">
              <button className="border border-gray-900 rounded-[188px] bg-white px-5 py-2 text-gray-800">
                Показать номер
              </button>
              <button className="bg-sky-100 text-white border rounded-[188px] px-5 py-2 flex items-center gap-2">
                <p>Заказать уборку</p>
                <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-[32px] text-black-200 leading-[45px] font-medium">
                {detailCompany?.name}
              </h2>

              <p className="text-base text-gray-500 font-normal leading-[25px]">
                Выполнено заказов:
                <span className="text-base text-black-100 px-2">22</span>
              </p>
              <span className="flex flex-row  items-center">
                {stars.map((star) => {
                  return (
                    <Icon
                      key={star}
                      icon={"/star_feedback_in.svg"}
                      width={16}
                      height={16}
                    />
                  );
                })}
                <p className="px-2 text-base  font-normal">{"(0 отзывов)"}</p>
              </span>
              <div className="flex flex-row justify-between items-center  mobile:flex-col mobile:justify-start mobile:items-start">
                <div className="flex justify-between flex-row mobile:flex-col  w-full">
                  <div
                    className="text-base  
                 text-gray-700 font-normal flex items-center p-0 mobile: flex-row"
                  >
                    <Icon icon={"/location_icon.svg"} width={24} height={24} />
                    <p className="px-2">{detailCompany?.address}</p>
                    <p className="px-2 text-sky-100 hover:cursor-pointer">
                      На карте
                    </p>
                  </div>
                  <div className="flex flex-row items-center justify-between gap-2 mobile:py-5 mobile:justify-start">
                    {activeSocials?.map((item) => {
                      const isActive = social_network
                        .map(
                          (social_network_item: SocialNetwork) =>
                            social_network_item.social_network
                        )
                        .includes(item.icon);
                      return (
                        <button
                          onClick={() => router.push(`/${item.link}`)}
                          disabled={!isActive}
                          className={`rounded-full w-9 h-9  ${
                            isActive ? "bg-sky-100" : "bg-black-100 opacity-50"
                          }  flex  items-center justify-center`}
                          key={item?.icon}
                        >
                          <Icon
                            icon={`/${item.icon}.svg`}
                            width={item.w}
                            height={item.h}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button className="w-full hidden mobile:flex justify-center rounded-[188px] border py-3 text-base text-gray-800 leading-[18px]">
                  Показать номер
                </button>
              </div>
            </div>
          </div>
          <nav className="border-t py-5 px-4 overflow-y-auto">
            <ul className="flex flex-row justify-between snap-proximity snap-x ">
              {NAVIGATION_COMPANY.map((nav) => (
                <li
                  key={nav.id}
                  className="text-base m-0 p-0 text-black-100 font-normal leading-5 px-3 py-1 flex-shrink-0 flex-grow-0   border-sky-300 rounded-b-lg hover:font-semibold"
                >
                  <a href={"#" + nav.link}>{nav.name}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <Services companyId={companyId} />
      <Tools tools={detailCompany?.equipment} />
      <WorkTimes companyId={companyId} />
      <Employers companyId={companyId} />
      <Faqs companyId={companyId} />
    </>
  );
}
