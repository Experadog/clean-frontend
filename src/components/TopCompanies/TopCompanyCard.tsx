import React from "react";
import Icon from "../UI/icon/icon";
import Image from "next/image";
import {
  CategoryChildren,
  CompanyItemType,
} from "@/app/[locale]/company-list/types";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export default function TopCompanyCard({
  id,
  background_photo,
  logo,
  name,
  services,
  slug,
  certified_company,
  is_favorite,
}: CompanyItemType) {
  const t = useTranslations();
  const { locale } = useParams();
  const stars = Array(5).fill(0);

  const onNavigateCompany = () => {
    const domain = window.location.hostname.includes("localhost")
      ? `${slug}.localhost:3000`
      : `${slug}.front.clean.kg`;
    const url = `${window.location.protocol}//${domain}`;

    // Cookies.set("companyId", JSON.stringify(id));
    localStorage.setItem("companyId", JSON.stringify(id));
    window.location.href = url;
  };

  return (
    <div
      onClick={onNavigateCompany}
      className="bg rounded-2xl w-[23%] tablet:w-[47%] mobile:w-full border hover:cursor-pointer transform transition-transform duration-300 hover:scale-105"
    >
      <div
        className="relative flex justify-center flex-1 pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-full h-[158px]"
        style={{ backgroundImage: `url(${background_photo})` }}
      >
        {is_favorite && (
          <Icon
            icon="/favorite_icon.svg"
            width={24}
            height={24}
            style="absolute top-4 right-4"
          />
        )}

        <div className="absolute top-[73%]">
          <div className="border-2 h-20 w-20 flex justify-center rounded-full bg-white">
            <Image
              className="rounded-full object-fill"
              src={logo}
              alt="logo"
              width={84}
              height={84}
            />
          </div>
          {certified_company && (
            <Icon
              icon="/certificate_company_icon.svg"
              width={24}
              height={24}
              style="absolute bottom-0 right-0"
            />
          )}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center mt-12">
        <h2 className="text-base px-3 text-center font-medium">{name}</h2>
        <p className="text-xs text-gray-500 font-normal">
          {t("completedOrders")}:{" "}
          <span className="text-base text-black-100 px-3">0</span>
        </p>
        <span className="text-base opacity-55 flex items-center font-normal">
          {stars.map((_, i) => (
            <Icon key={i} icon="/star_feedback_in.svg" width={16} height={16} />
          ))}
          0 {t("reviews")}
        </span>
      </div>

      <div className="gap-2 flex flex-wrap p-3 justify-center">
        {services.slice(0, 4).map((service: CategoryChildren) => {
          const serviceName =
            service[`name_${locale}` as keyof CategoryChildren] ||
            service.name_ru;
          return (
            <button
              key={service.id}
              title={String(serviceName)}
              className="rounded-[100px] bg-gray-600 text-xs px-3 py-2 truncate"
            >
              {serviceName}
            </button>
          );
        })}
      </div>
    </div>
  );
}
