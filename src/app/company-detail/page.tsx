"use client";
import React, { useEffect, useState } from "react";
import { api } from "../axios";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";
import { activeSocials, links } from "./utils";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { DetailCompany, SocialNetwork } from "./types";

export default function Company() {
  const searchParams = useSearchParams();
  const companyId = searchParams.get("companyId");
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

  return (
    <div className="container mx-auto">
      <nav className="my-5">
        <ul className="flex flex-row gap-3">
          <Link
            href={"/"}
            className="text-base text-black-400 font-norm flex items-center justify-center"
          >
            <span>Главный</span>
            <Icon icon={"/chevron-right.svg"} width={12} height={12} />
          </Link>
          <li>{detailCompany?.name}</li>
        </ul>
      </nav>
      <div className="rounded-2xl bg-white border mx-12 my-10 relative">
        <Image
          src={detailCompany?.background_photo as never}
          width={1000}
          height={100}
          alt={""}
          className="w-full h-full rounded-t-2xl"
        />
        <Image
          width={156}
          height={156}
          src={detailCompany?.logo as never}
          alt="logo"
          unoptimized
          className="rounded-full border absolute top-[320px] left-8"
        />
        <div className="p-8">
          <div className="gap-2 flex-row flex justify-end">
            <button className="border border-gray-900 rounded-[188px] bg-white px-5 py-2 text-gray-800">
              Показать номер
            </button>
            <button className="bg-sky-100 text-white border rounded-[188px] px-5 py-2 flex items-center gap-2">
              <p>Заказать уборку</p>
              <Icon icon={"/order_clear_icon.svg"} width={24} height={24} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-[32px] text-black-200 font-medium">
              {detailCompany?.name}
            </h2>
            <p className="text-xs text-gray-500 font-normal">
              Выполнено закозов:
              <span className="text-base text-black-100 px-2">22</span>
            </p>
            <div className="flex flex-row justify-between items-center">
              <span className="text-base text-gray-700 font-normal flex items-center p-0?">
                <Icon icon={"/location_icon.svg"} width={24} height={24} />
                <p className="px-2">{detailCompany?.address}</p>
                <p className="px-2 text-blue hover:cursor-pointer">На карте</p>
              </span>
              <div className="flex flex-row items-center justify-between gap-2">
                {activeSocials?.map((item) => {
                  const isActive = social_network
                    .map((link: SocialNetwork) => link.social_network)
                    .includes(item.icon);
                  return (
                    <button
                      disabled={isActive}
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
          </div>
        </div>

        <nav className="border-t py-3 px-4">
          <ul className="flex flex-row justify-between">
            {links.map((link) => (
              <li
                key={link}
                className="text-base m-0 p-0 text-black-100 font-normal leading-5 px-3 py-1 flex-shrink-0 flex-grow-0   border-sky-300 rounded-b-lg hover:font-semibold"
              >
                {link}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
