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

function slugify(input?: string): string {
  if (!input) return "";
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function localizedName(cat: CategoryItemType, locale: Locale): string {
  const byLocale =
    (locale === "ru" && cat.name_ru) ||
    (locale === "ky" && cat.name_ky) ||
    (locale === "en" && cat.name_en) ||
    cat.name_ky ||
    cat.name_ru ||
    cat.name_en ||
    cat.name ||
    "";
  return byLocale.trim();
}

function getCityParamFromCookie(): string | number | undefined {
  try {
    const raw = Cookies.get("selected_city");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { id?: number; name?: string };
    if (parsed?.name && parsed.name.trim()) return slugify(parsed.name);
    if (typeof parsed?.id === "number") return parsed.id;
    return undefined;
  } catch {
    return undefined;
  }
}

export default function CategoryServices({ categories }: { categories: CategoryItemType[] }) {
  const router = useRouter();
  const params = useParams();
  const currentLocale: Locale = (params.locale as Locale) || "ky";

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const getCategoryName = useCallback((category: CategoryItemType): string => {
    const name = category[`name_${currentLocale}` as keyof CategoryItemType];
    return (typeof name === "string" ? name : category.name_ky) || category.name_ky;
  }, [currentLocale]);

  function findParentByChildId(categories: CategoryItemType[], childId: number) {
    for (const p of categories) {
      const child = p.children?.find(c => c.id === childId);
      if (child) return { parent: p, child };
    }
    return { parent: undefined, child: undefined };
  }

  function findCategoryById(categories: CategoryItemType[], id: number) {
    for (const p of categories) {
      if (p.id === id) return p;
      const ch = p.children?.find(c => c.id === id);
      if (ch) return ch;
    }
    return undefined;
  }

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
    // 1) сохраняем ID в куку, чтобы ничего не ломать
    Cookies.set("categoryId", JSON.stringify(categoryId));

    // 2) собираем человекопонятные параметры
    const cityParam = getCityParamFromCookie(); // слаг имени города или id (бэкап)

    // определим: это подкатегория или родитель
    const { parent, child } = findParentByChildId(categories, categoryId);

    const qp = new URLSearchParams();

    if (cityParam !== undefined) qp.set("city", String(cityParam));

    if (child && parent) {
      // клик по подкатегории
      const subSlug = slugify(localizedName(child, currentLocale));
      qp.set("subcategory", subSlug || String(child.id)); // слаг, fallback — id
    } else {
      // клик по родительской категории
      const node = findCategoryById(categories, categoryId);
      const catSlug = slugify(node ? localizedName(node, currentLocale) : "");
      qp.set("category", catSlug || String(categoryId)); // слаг, fallback — id
    }

    qp.set("page", "0");

    router.push(`/cleaning-companies?${qp.toString()}`);
  };

  const slideWidth = 95;
  const rowMinHeight = 110;

  const navigation: NavigationOptions = {
    prevEl: ".leftButton",
    nextEl: ".rightButton",
  };

  return (
    <div className="border-b py-3 border-[#E1E1E1]">
      <div className="container mx-auto">
        <div className="relative">
          {!mounted ? (
            <div className="flex overflow-hidden gap-[10px]" style={{ minHeight: rowMinHeight }}>
              {result.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  style={{ width: slideWidth }}
                  className="border rounded-[20px] hover:cursor-pointer border-white hover:border hover:border-[#0162DD]"
                >
                  <div className="flex flex-col justify-end items-center">
                    <div className="h-11 w-11 tablet:w-6 tablet:h-6 tablet:min-w-6 tablet:min-h-6 pt-2 tablet:pt-0 flex items-center justify-center">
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
                    <p className="text-center flex flex-1 pt-2 pb-3 text-xs text-[#000000]" style={{ minHeight: 32 }}>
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
                  style={{ width: slideWidth, minHeight: rowMinHeight }}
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

          <div
            className={`leftButton cursor-pointer border rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center mobile:hidden absolute left-0 top-1/2 -translate-y-1/2 flex hover:bg-gray-75 transition duration-300 ${isBeginning ? "opacity-0 pointer-events-none" : ""}`}
            aria-hidden
          >
            <Image width={12} height={12} src={"/prev_icon.svg"} alt="prev" />
          </div>
          <div
            className={`rightButton cursor-pointer border rounded-full border-gray-300 w-[27px] h-[27px] justify-center items-center mobile:hidden absolute right-0 top-1/2 -translate-y-1/2 flex hover:bg-gray-75 transition duration-300 ${isEnd ? "opacity-0 pointer-events-none" : ""}`}
            aria-hidden
          >
            <Image width={12} height={12} src={"/next_icon.svg"} alt="next" />
          </div>
        </div>
      </div>
    </div>
  );
}