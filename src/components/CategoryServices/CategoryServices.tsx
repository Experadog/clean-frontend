"use client";

import { useRouter } from "@/i18n/routing";
import Cookies from "js-cookie";
import { useLocale } from "next-intl";
import Image from "next/image";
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
  slug?: string;
}

// --- helper'ы вне компонента, чтобы не попадали в deps хуков
const toSlug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

function citySlugFromCookie(): string {
  try {
    const raw = Cookies.get("selected_city");
    if (raw) {
      const parsed = JSON.parse(raw) as {
        slug?: string;
        name?: string;
        name_ru?: string;
        name_ky?: string;
        name_en?: string;
      };
      if (parsed.slug) return toSlug(parsed.slug);
      const byName = parsed.name_ru || parsed.name_ky || parsed.name_en || parsed.name;
      if (byName) return toSlug(byName);
    }
  } catch { }
  return "bishkek";
}

export default function CategoryServices({ categories }: { categories: CategoryItemType[] }) {
  const router = useRouter();
  const currentLocale = (useLocale().toLowerCase().split("-")[0] as Locale) || "ky";

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const getCategoryName = useCallback(
    (category: CategoryItemType): string => {
      const name = category[`name_${currentLocale}` as keyof CategoryItemType];
      return (typeof name === "string" ? name : category.name_ky) || category.name_ky;
    },
    [currentLocale]
  );

  function findParentByChildId(list: CategoryItemType[], childId: number) {
    for (const p of list) {
      const child = p.children?.find((c) => c.id === childId);
      if (child) return { parent: p, child };
    }
    return { parent: undefined, child: undefined };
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
    return categories.flatMap((item) => [make(item), ...(item.children?.map(make) ?? [])]);
  }, [categories, getCategoryName]);

  const onNavigateCompanyByCategoryId = useCallback(
    (categoryOrChildId: number) => {
      const { parent, child } = findParentByChildId(categories, categoryOrChildId);

      // одноразовые куки — чистим
      ["pref_service_id", "pref_service_slug", "pref_category_id", "categoryId"].forEach((k) =>
        Cookies.remove(k, { path: "/" })
      );

      let targetSlug = "";

      if (child && parent) {
        // подкатегория
        Cookies.set("pref_category_id", String(child.id), { path: "/", expires: 1 / 24 });
        const sSlug = child.slug || toSlug(getCategoryName(child));
        Cookies.set("pref_category_slug", sSlug, { path: "/", expires: 1 / 24 });
        targetSlug = sSlug;
      } else {
        // родительская категория
        Cookies.set("pref_category_id", String(categoryOrChildId), { path: "/", expires: 1 / 24 });
        const parentCat = categories.find((p) => p.id === categoryOrChildId);
        const pSlug = parentCat?.slug || (parentCat ? toSlug(getCategoryName(parentCat)) : "");
        Cookies.set("pref_category_slug", pSlug, { path: "/", expires: 1 / 24 });
        targetSlug = pSlug;
      }

      const citySlug = citySlugFromCookie();
      const seg = targetSlug && citySlug ? `/${targetSlug}-v-gorode-${citySlug}/` : "/"

      // субдомен? — уходим на основной домен с явной локалью
      const host = window.location.hostname;
      const isLocalhost = host.includes("localhost");
      const hasSubdomain = isLocalhost ? host.split(".").length > 1 : host.split(".").length > 2;

      if (hasSubdomain) {
        const protocol = window.location.protocol;
        const port = window.location.port ? `:${window.location.port}` : "";
        const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";
        window.location.href = `${protocol}//${baseDomain}/${currentLocale}/cleaning-companies${seg}`;
        return;
      }

      // NB: next-intl router сам префиксует локаль
      router.push(`/cleaning-companies${seg}`);
    },
    [categories, currentLocale, getCategoryName, router]
  );

  const navigation: NavigationOptions = {
    prevEl: ".leftButton",
    nextEl: ".rightButton",
  };

  return (
    <div className="border-b py-3 border-[#E1E1E1]">
      <div className="container mx-auto">
        <div className="relative">
          {!mounted ? (
            <div className="flex overflow-hidden gap-[10px] min-h-[110px] tablet:min-h-[90px]">
              {result.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className="w-[95px] h-[110px] tablet:w-[84px] tablet:h-[90px] border rounded-[20px] hover:cursor-pointer border-white hover:border hover:border-[#0162DD] flex"
                >
                  <div className="flex flex-col justify-center items-center pt-2">
                    <div className="h-11 w-11 tablet:w-6 tablet:h-6 tablet:min-w-6 tablet:min-h-6  flex items-center justify-center relative">
                      <Image
                        src={(item.icon || "/defaultServiceIcon.svg").replace(/^http:\/\//, "https://")}
                        alt="icon"
                        fill
                        sizes="44px"
                        className="object-contain"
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
              watchOverflow
              onInit={(swiper) => {
                swiper.navigation.update();
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              onSlideChange={(swiper) => {
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              className="min-h-[110px] tablet:min-h-[90px]"
            >
              {result.map((item) => (
                <SwiperSlide
                  key={item.id}
                  className="!w-auto"
                  onClick={() => onNavigateCompanyByCategoryId(item.id)}
                >
                  <div className="w-[95px] h-[110px] tablet:w-[84px] tablet:h-[90px] border hover:cursor-pointer border-white hover:border hover:border-[#0162DD] rounded-2xl">
                    <div className="flex flex-col justify-center items-center pt-2">
                      <div className="relative h-11 w-11 tablet:w-6 tablet:h-6 tablet:min-w-6 tablet:min-h-6 flex items-center justify-center">
                        <Image
                          src={(item.icon ? item.icon : "/defaultServiceIcon.svg").replace(/^http:\/\//, "https://")}
                          alt="icon"
                          fill
                          sizes="44px"
                          className="object-contain"
                          loading="lazy"
                        />
                      </div>
                      <p className="text-center flex flex-1 pt-2 pb-3 text-xs text-[#000000]">
                        {item.name}
                      </p>
                    </div>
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