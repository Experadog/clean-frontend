"use client";
import { useRouter } from "@/i18n/routing";
import Cookies from "js-cookie";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

type Locale = "ky" | "ru" | "en";

export interface CategoryItemType {
  id: number;
  name_ru: string;
  name_ky: string;
  name_en: string;
  icon: string;
  children?: CategoryItemType[];
  name?: string;
}

export default function CategoryServices({
  categories,
}: {
  categories: CategoryItemType[];
}) {
  const router = useRouter();
  const params = useParams();
  const currentLocale: Locale = (params.locale as Locale) || "ky";
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const getCategoryName = (category: CategoryItemType): string => {
    const name = category[`name_${currentLocale}` as keyof CategoryItemType];
    return (
      (typeof name === "string" ? name : category.name_ky) || category.name_ky
    );
  };

  const result = categories.reduce<CategoryItemType[]>(
    (acc, item: CategoryItemType) => {
      const category: CategoryItemType = {
        name: getCategoryName(item),
        icon: item.icon,
        id: item.id,
        children: item.children,
        name_ru: "",
        name_ky: "",
        name_en: "",
      };
      acc.push(category);

      // Обработка детей категории
      if (item.children && item.children.length > 0) {
        item.children.forEach((child: CategoryItemType) => {
          return acc.push({
            name: getCategoryName(child),
            icon: child.icon,
            id: child.id,
            children: child.children,
            name_ru: "",
            name_ky: "",
            name_en: "",
          });
        });
      }

      return acc;
    },
    []
  );

  const onNavigateCompanyByCategoryId = (categoryId: number) => {
    // localStorage.setItem("categoryId", JSON.stringify(categoryId));
    Cookies.set("categoryId", JSON.stringify(categoryId));

    router.push(`/cleaning-companies`);
  };

  return (
    <div className="border-b py-3 border-[#E1E1E1]">
      <div className="container mx-auto">
        <div className="swiper-container bg-red">
          <Swiper
            modules={[Navigation]}
            slidesPerView={7}
            spaceBetween={10}
            navigation={{
              prevEl: ".leftButton",
              nextEl: ".rightButton",
            }}
            breakpoints={{
              0: {
                slidesPerView: 4,
              },
              375: {
                slidesPerView: 4,
              },
              768: {
                slidesPerView: 4,
              },
              1380: { slidesPerView: 6 },
              1440: {
                slidesPerView: 12,
              },
            }}
            onSlideChange={(swiper) => {
              setIsBeginning(swiper.isBeginning);
              setIsEnd(swiper.isEnd);
            }}
            onSwiper={(swiper) => {
              setTimeout(() => {
                swiper?.navigation?.update();
              });
            }}
          >
            {result?.map((item: CategoryItemType) => {
              return (
                <SwiperSlide
                  style={{ width: 95 }}
                  key={item.id}
                  className="border hover:cursor-pointer border-white hover:border hover:border-[#0162DD]"
                  onClick={() => onNavigateCompanyByCategoryId(item.id)}
                >
                  <div className="flex flex-col justify-end items-center">
                    <div className="h-11 w-11 tablet:w-6 tablet:h-6 tablet:min-w-6 tablet:min-h-6 pt-2 tablet:pt-0 flex items-center justify-center">
                      <Image
                        src={item.icon ? item.icon : "/defaultServiceIcon.svg"}
                        alt="icon"
                        width={44}
                        height={44}
                        className="w-full h-full"
                        unoptimized
                        loading="lazy"
                      />
                    </div>
                    <p className="text-center flex flex-1 pt-2 pb-3 text-xs text-[#000000]">
                      {item.name}
                    </p>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
          <div
            id="nav-button"
            className={`border hover:cursor-pointer rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center mobile:hidden flex leftButton hover:bg-gray-75 transition duration-300 ${isBeginning ? "hidden" : "flex"
              }`}
          >
            <Image width={12} height={12} src={"/prev_icon.svg"} alt="icon" priority />
          </div>
          <div
            id="nav-button"
            className={`border hover:cursor-pointer rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center flex mobile:hidden rightButton hover:bg-gray-75 transition duration-300 ${isEnd ? "hidden" : "flex"
              }`}
          >
            <Image width={12} height={12} src={"/next_icon.svg"} alt="icon" priority />
          </div>
        </div>
      </div>
    </div>
  );
}
