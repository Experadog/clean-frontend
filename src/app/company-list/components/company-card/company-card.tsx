import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import Image from "next/image";
import { CompanyItemType } from "../../types";
import { useRouter } from "next/navigation";
import default_image from "../../../../../public/default_background_photo.png";

export default function CompanyCard({
  name,
  id,
  logo,
  services,
  background_photo,
}: CompanyItemType) {
  const navigation = useRouter();
  const [stars] = useState([1, 2, 3, 4, 5]);
  return (
    <div
      onClick={() => navigation.push(`company-detail?companyId=${id}`)}
      className="max-h-[451px] tablet:h[451px] mobile:h-[451px] justify-between table:self-center  border flex   mobile:w-full   flex-col  rounded-2xl  bg-white hover:cursor-pointer"
      key={id}
    >
      <div
        className="flex justify-center relative flex-1  pb-16 bg-cover bg-no-repeat bg-center rounded-xl w-[310px] h-auto"
        style={{
          backgroundImage: `url(${
            background_photo === null ? default_image : background_photo
          })`,
          borderRadius: 12,
          height: 152,
          width: "auto",
        }}
      >
        <div className="absolute top-5 right-5 flex">
          <Icon icon={"/favorite_icon.svg"} width={24} height={24} />
        </div>

        <Image
          className="w-[84px] rounded-full h-auto object-cover absolute top-[50%] left-[34%] tablet:left-[40%]  tablet:top-[70%] mobile:top-[83%]  mobile:left-[43%] min-mobile:left-[36%] min-mobile:top-[73%]"
          src={logo}
          alt={"logo"}
          width={84}
          height={84}
        />
      </div>

      <div className="flex flex-col   p-4 pt-12 flex-1 pb-0">
        <div className="flex flex-col justify-center items-center">
          <span className="flex flex-row">
            <h2 className="text-base font-medium text-black-200 text-center">
              {name}
            </h2>
          </span>
          <p className="text-xs text-gray-500 font-normal">
            Выполнено заказов:
            <span className="text-base text-black-100 px-2">22</span>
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
            0 отзывов
          </span>
        </div>

        <div className="my-5 gap-2 flex flex-wrap scroll-smooth">
          {services.slice(0, 4).map((service) => {
            return (
              <button
                title={service}
                key={service}
                className="rounded-[100px] whitespace-nowrap overflow-hidden  truncate text-ellipsis bg-gray-600 text-xs px-3 py-2"
              >
                {service}
              </button>
            );
          })}
        </div>
      </div>
      <button className="rounded-[188px] mx-4 mb-4 border text-base font-medium bg-sky-600 text-blue-200 px-5 py-2">
        Заказать уборку
      </button>
    </div>
  );
}
