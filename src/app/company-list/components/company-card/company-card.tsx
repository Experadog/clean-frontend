import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import Image from "next/image";
import { CompanyItemType } from "../../types";
import { useRouter } from "next/navigation";
import default_image from "../../../../../public/default_bg_company.png";

export default function CompanyCard({
  name,
  id,
  logo,
  services,
  background_photo,
  slug,
}: CompanyItemType) {
  const navigation = useRouter();
  const [stars] = useState([1, 2, 3, 4, 5]);
  const onNavigate = (slug: string, id: number) => {
    navigation.push(`/${slug}`);
    localStorage.setItemItem("companyId", JSON.stringify(id));
  };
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
            src={logo}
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
              {name}
            </h2>
          </span>
          <p className="text-xs text-gray-500 font-normal">
            Выполнено заказов:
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
            0 отзывов
          </span>
        </div>

        <div className="gap-2 grid grid-cols-2 flex-1  scroll-smooth mb-6 mt-4">
          {services.slice(0, 4).map((service) => {
            return (
              <button
                title={service}
                key={service}
                className="rounded-[100px] text-[#000000] whitespace-nowrap overflow-hidden  truncate text-ellipsis bg-gray-600 text-xs px-3 py-3"
              >
                {service}
              </button>
            );
          })}
          <button className="rounded-[100px]  px-3 py-3 w-[42px] text-white  bg-[#000000] text-xs">
            Все
          </button>
        </div>
        <button className="rounded-[188px] py-3  border border-[#00000014] text-base font-medium bg-sky-600 text-blue-200">
          Заказать уборку
        </button>
      </div>
    </div>
  );
}
