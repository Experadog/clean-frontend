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

type CategoryItemType = {
  id: number;
  icon: string;
  name_ru: string | null;
};

export default function CategoryServices() {
  const navigation = useRouter();
  const [services, serServices] = useState([]);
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

  return (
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
          {services?.map((item: CategoryItemType) => {
            return (
              <SwiperSlide
                key={item.id}
                className="hover:cursor-pointer items-center"
                onClick={() =>
                  navigation.push(`/company-list?category=${item.id}`)
                }
              >
                <Image
                  src={item.icon}
                  alt="icon"
                  width={44}
                  height={44}
                  className="p-1 h-11 w-11 mobile:w-6 mobile:h-6"
                  unoptimized
                  loading="lazy"
                  style={{ height: 11 }}
                />
                <p className="text-center text-xs">{item.name_ru}</p>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <button
          ref={prevRef}
          id="nav-button"
          style={{
            left: "10px",
            display: "none",
          }}
          className="border rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center tablet::hidden flex"
        >
          <Image width={12} height={12} src={"/prev_icon.svg"} alt="icon" />
        </button>
        <button
          id="nav-button"
          ref={nextRef}
          style={{
            right: "10px",
          }}
          className="border rounded-full  border-gray-300 w-[27px] h-[27px] justify-center  flex tablet:hidden"
        >
          <Image width={12} height={12} src={"/next_icon.svg"} alt="icon" />
        </button>
      </div>
    </div>
  );
}
