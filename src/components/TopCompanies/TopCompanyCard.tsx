import React, { useState } from "react";
import Icon from "../UI/icon/icon";
import Image from "next/image";
import {
  CategoryChildren,
  CompanyItemType,
} from "@/app/[locale]/company-list/types";
import { useRouter } from "@/i18n/routing";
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
  // const handleRedirect = (companyName: string) => {
  //   const isLocalhost = window.location.hostname === "localhost";
  //   const protocol = window.location.protocol; // http или https

  //   const subdomain = isLocalhost
  //   ? `${companyName}.localhost:3000` // Localhost subdomains
  //   : `${companyName}.front.clean.kg`;

  // window.location.href = `${protocol}//${subdomain}`;
  // };

  const [stars] = useState([1, 2, 3, 4, 5]);
  const t = useTranslations();
  const navigation = useRouter();
  const params = useParams();
  const currentLocale = params.locale;

  const onNavigateCompany = (slug: string) => {
    navigation.push(`/${slug}`)
    // handleRedirect(slug);
  };

  return (
    <div
      onClick={() => onNavigateCompany(slug)}
      className="bg rounded-2xl w-[23%] tablet:w-[47%] mobile:w-full border hover:cursor-pointer transform transition-transform duration-300 hover:scale-105"
      key={id}
    >
      <div
        className=" flex justify-center relative flex-1 pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-full h-[158px]"
        style={{
          backgroundImage: `url(${background_photo})`,
          borderRadius: 12,
        }}
      >
        {is_favorite ? (
          <div className="absolute top-[16px] right-[16px] flex">
            <Icon icon={"/favorite_icon.svg"} width={24} height={24} />
          </div>
        ) : null}
        <div className="absolute  top-[73%]">
          <div className="border-2 h-[84px] w-[84px] flex justify-center rounded-full bg-white">
            <Image
              className="rounded-full bg-cover object-fill"
              src={logo}
              alt={"logo"}
              width={84}
              height={84}
            />
          </div>

          {certified_company ? (
            <div className="absolute bottom-0 right-0">
              <Icon
                icon="/certificate_company_icon.svg"
                width={24}
                height={24}
              />
            </div>
          ) : null}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center mt-12">
        <h2 className="text-base px-3 text-center font-medium">{name}</h2>
        <p className="text-xs text-gray-500 font-normal">
          {t("completedOrders")}:
          <span className="text-base text-black-100 px-3">0</span>
        </p>
        <span className="text-base opacity-55 flex flex-row font-normal">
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
          0 {t("reviews")}
        </span>
      </div>
      <div className="gap-2 flex flex-wrap scroll-smooth p-3 justify-center">
        {services.slice(0, 4).map((service: CategoryChildren) => {
          return (
            <button
              title={String(
                service[`name_${currentLocale}` as keyof CategoryChildren] ??
                  (service.name_ru as string)
              )}
              key={service.id}
              className="rounded-[100px] whitespace-nowrap overflow-hidden truncate text-ellipsis bg-gray-600 text-xs px-3 py-2"
            >
              {service[`name_${currentLocale}` as keyof CategoryChildren] ??
                (service.name_ru as string)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
