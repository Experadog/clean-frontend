"use client";
import { useRouter } from "@/i18n/routing";
import Cookies from "js-cookie";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { NavigationOptions } from "swiper/types";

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

export default function CategoryServices({ categories }: { categories: CategoryItemType[] }) {
  const router = useRouter();
  const params = useParams();
  const currentLocale: Locale = (params.locale as Locale) || "ky";

  // до маунта показываем статичный список (12 элементов), чтобы не было CLS
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // состояние стрелок (для скрытия/показа)
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const getCategoryName = useCallback((category: CategoryItemType): string => {
    const name = category[`name_${currentLocale}` as keyof CategoryItemType];
    return (typeof name === "string" ? name : category.name_ky) || category.name_ky;
  }, [currentLocale]);

  const result = useMemo(() => {
    const make = (x: CategoryItemType): CategoryItemType => ({
      id: x.id,
      icon: x.icon ?? "/defaultServiceIcon.svg",
      children: x.children,
      name: getCategoryName(x),
      name_ru: "",
      name_ky: "",
      name_en: "",
    });
    return categories.flatMap(item => [make(item), ...(item.children?.map(make) ?? [])]);
  }, [categories, getCategoryName]);

  const onNavigateCompanyByCategoryId = (categoryId: number) => {
    Cookies.set("categoryId", JSON.stringify(categoryId));
    router.push(`/cleaning-companies`);
  };

  // фиксируем размеры карточек, как в слайдах
  const slideWidth = 95;
  const rowMinHeight = 110;

  // навигация — обратно на классы, как у тебя было (кнопки снова работают стабильно)
  const navigation: NavigationOptions = {
    prevEl: ".leftButton",
    nextEl: ".rightButton",
  };

  return (
    <div className="border-b py-3 border-[#E1E1E1]">
      <div className="container mx-auto">
        <div className="relative">
          {!mounted ? (
            // SSR-пререндер: 12 карточек, те же габариты и скругления, что и в SwiperSlide
            <div className="flex overflow-hidden gap-[10px]" style={{ minHeight: rowMinHeight }}>
              {result.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  style={{ width: slideWidth }}
                  className="border rounded-[20px] hover:cursor-pointer border-white hover:border hover:border-[#0162DD]"
                >
                  <div className="flex flex-col justify-end items-center">
                    <div
                      className="h-11 w-11 tablet:w-6 tablet:h-6 tablet:min-w-6 tablet:min-h-6 pt-2 tablet:pt-0 flex items-center justify-center"
                    >
                      <Image
                        src={item.icon || "/defaultServiceIcon.svg"}
                        alt="icon"
                        width={44}
                        height={44}
                        className="w-full h-full"
                        unoptimized
                        loading="lazy"
                      />
                    </div>
                    <p
                      className="text-center flex flex-1 pt-2 pb-3 text-xs text-[#000000] line-clamp-2"
                      style={{ minHeight: 32 }}
                    >
                      {item.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Swiper
              modules={[Navigation]}
              navigation={navigation}
              slidesPerView="auto"
              spaceBetween={10}
              watchOverflow={true}
              onInit={(swiper) => {
                swiper.navigation.update();
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              onSlideChange={(swiper) => {
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              style={{ minHeight: rowMinHeight }}
            >
              {result.map((item) => (
                <SwiperSlide
                  style={{ width: 95, minHeight:rowMinHeight }}
                  key={item.id}
                  className="border hover:cursor-pointer border-white hover:border hover:border-[#0162DD] rounded-2xl"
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

              ))}
            </Swiper>
          )}

          {/* Кнопки навигации (классы совпадают с navigation.prevEl/nextEl) */}
          <div
            className={`leftButton cursor-pointer border rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center mobile:hidden absolute left-0 top-1/2 -translate-y-1/2 flex hover:bg-gray-75 transition duration-300 ${isBeginning ? "opacity-0 pointer-events-none" : ""
              }`}
            aria-hidden
          >
            <Image width={12} height={12} src={"/prev_icon.svg"} alt="prev" />
          </div>
          <div
            className={`rightButton cursor-pointer border rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center mobile:hidden absolute right-0 top-1/2 -translate-y-1/2 flex hover:bg-gray-75 transition duration-300 ${isEnd ? "opacity-0 pointer-events-none" : ""
              }`}
            aria-hidden
          >
            <Image width={12} height={12} src={"/next_icon.svg"} alt="next" />
          </div>
        </div>
      </div>
    </div>
  );
}