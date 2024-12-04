"use client";
import { api } from "@/app/axios";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useRouter } from "next/navigation";
import { CategoryItemType } from "@/app/types";

export default function CategoryServices() {
  const navigation = useRouter();
  const [services, serServices] = useState<CategoryItemType[]>([]);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => {
    api
      .get("/directories/categories/")
      .then((res) => {
        serServices(res.data.results);
      })
      .catch((e) => {
        console.log(e);
      });
  }, []);

  const result = services.reduce<CategoryItemType[]>(
    (acc, item: CategoryItemType) => {
      const category: CategoryItemType = {
        name_ru: item.name_ru,
        icon: item.icon,
        id: item.id,
        children: item.children,
      };
      acc.push(category);
      if (item.children && item.children.length > 0) {
        item.children.forEach((child: CategoryItemType) => {
          acc.push({
            name_ru: child.name_ru,
            icon: child.icon,
            id: child.id,
            children: child.children,
          });
        });
      }

      return acc;
    },
    []
  );

  return (
    <div className="border-b py-3 border-[#E1E1E1]">
      <div className="container mx-auto">
        <div className="swiper-container">
          <Swiper
            slidesPerView={7}
            spaceBetween={10}
            modules={[Navigation]}
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
            }}
            className="swiper"
            onSlideChange={(swiper) => {
              if (
                window.innerWidth <= 769 &&
                prevRef.current &&
                nextRef.current
              ) {
                // Hide both navigation buttons on small screens
                (prevRef.current as HTMLElement).style.display = "none";
                (nextRef.current as HTMLElement).style.display = "none";
              } else {
                // Default behavior for showing/hiding based on slider state
                if (swiper.isBeginning && prevRef.current) {
                  (prevRef.current as HTMLElement).style.display = "none";
                } else if (prevRef.current) {
                  (prevRef.current as HTMLElement).style.display = "flex";
                }

                if (swiper.isEnd && nextRef.current) {
                  (nextRef.current as HTMLElement).style.display = "none";
                } else if (nextRef.current) {
                  (nextRef.current as HTMLElement).style.display = "flex";
                }
              }
            }}
            breakpoints={{
              375: {
                slidesPerView: 4,
                spaceBetween: 10,
              },
              768: {
                slidesPerView: 4,
              },
              900: { slidesPerView: 6 },
              1440: {
                slidesPerView: 12,
              },
            }}
            onSwiper={(swiper) => {
              setTimeout(() => {
                swiper.navigation.update();
              });
            }}
          >
            {result?.map((item: CategoryItemType) => {
              return (
                <SwiperSlide
                  style={{ width: 95 }}
                  key={item.id}
                  className="hover:cursor-pointer items-center hover:border"
                  onClick={() =>
                    navigation.push(`/company-list?category=${item.id}`)
                  }
                >
                  <Image
                    src={item.icon}
                    alt="icon"
                    width={44}
                    height={44}
                    className="p-1 flex flex-1 h-11 w-11 pt-3 mobile:w-6 mobile:h-6"
                    unoptimized
                    loading="lazy"
                  />
                  <p className="text-center flex flex-1 pt-2 pb-3 text-xs text-[#000000]">
                    {item.name_ru}
                  </p>
                </SwiperSlide>
              );
            })}
          </Swiper>
          <div
            ref={prevRef}
            id="nav-button"
            style={{
              left: "-3px",
              display: "none",
            }}
            className="border hover:cursor-pointer rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center tablet::hidden flex"
          >
            <Image width={12} height={12} src={"/prev_icon.svg"} alt="icon" />
          </div>
          <div
            id="nav-button"
            ref={nextRef}
            style={{
              right: "-3px",
            }}
            className="border hover:cursor-pointer rounded-full  border-gray-300 w-[27px] h-[27px] justify-center  flex tablet:hidden"
          >
            <Image width={12} height={12} src={"/next_icon.svg"} alt="icon" />
          </div>
        </div>
      </div>
    </div>
  );
}
