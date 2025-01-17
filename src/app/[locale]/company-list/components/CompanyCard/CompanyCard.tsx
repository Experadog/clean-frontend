import Icon from "@/components/UI/icon/icon";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CategoryChildren, CompanyItemType } from "../../types";
import { useRouter } from "@/i18n/routing";
import {useTranslations} from 'next-intl';
import { api } from "@/app/axios";
import default_image from "../../../../../../public/default_background_company.png";
import DefaultLogo from "../../../../../../public/logo_default.png";
import { useParams } from "next/navigation";

export default function CompanyCard({
  name_ru,
  name_ky,
  name_en,
  id,
  logo,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  services,
  background_photo,
  slug,
}: CompanyItemType, ) {
  const t = useTranslations();
  const navigation = useRouter();
  const [stars] = useState([1, 2, 3, 4, 5]);
  const onNavigate = (slug: string, id: number) => {
    navigation.push(`/${slug}`);
    localStorage.setItem("companyId", JSON.stringify(id));
  };
  const [serviceCard, setServiceCard] = useState([]);
  const params = useParams();
  const currentLocale = params.locale
  const getName = (service: CategoryChildren) => {
  const localeKey = `name_${currentLocale}` as keyof CategoryChildren;
  return service[localeKey] ?? service.name_ru;
  };

  useEffect(() => {
    api
      .get(`/companies/${id}/company-services/`)
      .then((res) => {
        setServiceCard(res.data.results);
      })
      .catch((e) => {
        console.log(e);
      })
  },[id])

  return (
    <div
      onClick={() => onNavigate(slug, id)}
      className="min-h-[451px] bg-[#FFFFFF] relative tablet:h[451px] mobile:h-[451px] justify-between table:self-center  border border-[#ECECEC] flex   mobile:w-full   flex-col  rounded-2xl  bg-white hover:cursor-pointer"
      key={id}
    >
      <div
        className="flex border justify-center items-center bg-[length:100%_100%]  rounded-xl h-[152px] tablet:h-[158px] mobile:h-[158px] bg-center bg-no-repeat"
        style={{
          backgroundImage: background_photo
            ? `url(${background_photo}) `
            : `url(${default_image})`,
          borderRadius: 12,
        }}
      >
        <div className="absolute top-[16px] right-[16px] flex">
          <Icon icon={"/favorite_icon.svg"} width={24} height={24} />
        </div>
        <div className="flex items-center justify-center w-[84px] rounded-full h-[84px] bg-[#BEAAAA] absolute top-[108px]   tablet:top-[108px] mobile:top-[82px] ">
          <Image
            className="w-[84px] rounded-full h-auto object-cover"
            src={logo || DefaultLogo}
            alt={"logo"}
            width={84}
            height={84}
          />
        </div>
      </div>

      <div className="flex flex-col px-[18px] py-4 mt-8">
        <div className="flex flex-col justify-center items-center gap-1">
          <span className="flex flex-row">
            <h2 className="text-base font-medium text-black-200 text-center">
              {getName({ name_ru, name_ky, name_en, id: 0 })}
            </h2>
          </span>
          <p className="text-xs text-gray-500 font-normal">
            {t('completedOrders')}:
            <span className="text-base text-black-100 px-2">22</span>
          </p>
          <span className="text-base opacity-55 flex flex-row font-normal text-[#3B3F5C]">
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
            0 {t('reviews')}
          </span>
        </div>

        <div className="gap-2 grid grid-cols-2 flex-1  scroll-smooth mb-6 mt-4">
          {serviceCard.slice(0,4).map(({service, id}) => {
            return (
              <button
                title={service[`name_${currentLocale}` as keyof CategoryChildren]}
                key={id}
                className="rounded-[100px] text-[#000000] whitespace-nowrap overflow-hidden  truncate text-ellipsis bg-gray-600 text-xs px-3 py-3"
              >
                {service[`name_${currentLocale}` as keyof CategoryChildren]}
              </button>
            );
          })}
        </div>
        <button className="rounded-[188px] py-3  border border-[#00000014] text-base font-medium bg-sky-600 text-blue-200">
          {t('orderCleaning')}
        </button>
      </div>
    </div>
  );
}
