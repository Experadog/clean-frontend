"use client";
import React, { useRef } from "react";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useTranslations } from "next-intl";
import Icon from "../UI/icon/icon";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "../FeedbackAll/style.css";

const DATA = [
  {
    comment:
      "Flow transformed my energy use. Efficient, green tech, outstanding service!",
    raitung: 4.9,
    company: {
      name: "Назвние компании",
      logo: "",
      desctiption: "Solar energy service",
    },
  },
  {
    comment:
      "Flow transformed my energy use. Efficient, green tech, outstanding service!",
    raitung: 4.9,
    company: {
      name: "Назвние компании",
      logo: "",
      desctiption: "Solar energy service",
    },
  },
  {
    comment:
      "Flow transformed my energy use. Efficient, green tech, outstanding service!",
    raitung: 4.9,
    company: {
      name: "Назвние компании",
      logo: "",
      desctiption: "Solar energy service",
    },
  },
  {
    comment:
      "Flow transformed my energy use. Efficient, green tech, outstanding service!",
    raitung: 4.9,
    company: {
      name: "Назвние компании",
      logo: "",
      desctiption: "Solar energy service",
    },
  },
  {
    comment:
      "Flow transformed my energy use. Efficient, green tech, outstanding service!",
    raitung: 4.9,
    company: {
      name: "Назвние компании",
      logo: "",
      desctiption: "Solar energy service",
    },
  },
];

export default function FeedbackAll() {
  const t = useTranslations();
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  return (
    <div className="bg-[#1A78F2] py-[100px] tablet:py-16 mobile:py-8">
      <div className="container tablet:px-[1rem] mobile:[1rem]">
        <div className="flex flex-col">
          <div>
            <h2 className="text-4xl tablet:text-[32px] mobile:text-2xl text-white font-semibold leading-[68px] tablet:leading-10">
              {t("joinTheCompaniesThatTrustUs")}
            </h2>
            <p className="text-white  text-[18px] leading-[18px] pt-4">
              {t("createYourSuccessStoryWithClean")}
            </p>
          </div>
          <div className="py-11 tablet:py-8 mobile:py-8">
            <Swiper
              modules={[Pagination, Navigation]}
              slidesPerView={3}
              spaceBetween={24}
              navigation={{
                nextEl: ".swipper-button-next",
                prevEl: ".swipper-button-prev",
              }}
              pagination={{
                el: ".swipper-pagination",
                clickable: true,
              }}
              breakpoints={{
                300: {
                  slidesPerView: 1.2,
                },
                375: {
                  slidesPerView: 1.2,
                },
                768: {
                  slidesPerView: 2,
                },
                900: { slidesPerView: 2 },
                1440: {
                  slidesPerView: 3,
                  spaceBetween: 24,
                },
              }}
              className="flex flex-row justify-between"
            >
              {DATA.map((item, index) => {
                return (
                  <SwiperSlide key={index}>
                    <div className="bg-white rounded-xl p-10 transform transition-transform duration-300 hover:scale-95 hover:cursor-pointer">
                      <span className="flex flex-row items-baseline gap-2">
                        <div>
                          <Icon
                            icon={"/star_user_icon.svg"}
                            width={20}
                            height={20}
                          />
                        </div>
                        <div>
                          <p className="text-xl text-[#222222]  font-semibold leading-[30px]">
                            {item.raitung}
                          </p>
                        </div>
                      </span>

                      <p className="text-2xl py-5 text-[#1D1F1E]">
                        &quot;{item.comment}&quot;
                      </p>
                      <div className="flex flex-row gap-6 items-center">
                        <div className="w-[56px] h-[56px] bg-gray-200 rounded-full" />
                        <div className="flex flex-col gap-1">
                          <h4 className="text-xl font-medium leading-6 text-[#1D1F1E]">
                            {item.company.name}
                          </h4>
                          <p className="text-lg text-[#646A69] font-normal leading-4">
                            {item.company.desctiption}
                          </p>
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
            <div className="button-swipper flex flex-row justify-between mt-8 mobile:hidden">
              <button
                ref={prevRef}
                className="swipper-button-prev flex items-center justify-center text-[#000000] disabled:bg-[#E0E0E0] w-[60px] h-[60px] bg-white rounded-full hover:bg-gray-75 transition duration-300"
              >
                <Icon icon="/leftArr.svg" width={15} height={8} />
              </button>
              <div
                style={{ width: "auto" }}
                className="swipper-pagination flex pt-5 flex-row  shrink h-full justify-center gap-3"
              />
              <button
                ref={nextRef}
                className="swipper-button-next flex items-center justify-center text-[#000000] disabled:bg-[#E0E0E0] w-[60px] h-[60px] bg-white rounded-full hover:bg-gray-75 transition duration-300"
              >
                <Icon icon="/rightArr.svg" width={15} height={8} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
