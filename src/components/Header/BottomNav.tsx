"use client";

import { User } from "@/app/[locale]/account/appeal/Appeal";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type Locale = "ru" | "ky" | "en";

type NavItem = {
  name_ru: string;
  name_ky: string;
  name_en: string;
  icon: string;
  active_icon: string;
  path: string;             // без locale-префикса, напр. "/cleaning-companies"
  requiresAuth: boolean;
};

const navArray: NavItem[] = [
  {
    name_ru: "Главная",
    name_ky: "Үй",
    name_en: "Home",
    icon: "/home_icon.svg",
    active_icon: "/home_active_icon.svg",
    path: "/",
    requiresAuth: false,
  },
  {
    name_ru: "Услуги",
    name_ky: "Кызматтар",
    name_en: "Services",
    icon: "/star_icon.svg",
    active_icon: "/star_active_icon.svg",
    path: "/cleaning-companies",
    requiresAuth: false,
  },
  {
    name_ru: "Избранное",
    name_ky: "Сүйүктүүлөр",
    name_en: "Favorites",
    icon: "/heart_icon.svg",
    active_icon: "/heart_active_icon.svg",
    path: "/account/favorites",
    requiresAuth: true,
  },
  {
    name_ru: "Аккаунт",
    name_ky: "Каттоо эсеби",
    name_en: "Account",
    icon: "/user_icon.svg",
    active_icon: "/user_active_icon.svg",
    path: "/account/cabinet",
    requiresAuth: true,
  },
];

type BottomNavProps = {
  user?: User;
  setLoginModal: (value: boolean) => void;
};

export default function BottomNav({ user, setLoginModal }: BottomNavProps) {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as Locale) || "ky";
  const pathname = usePathname();

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollTop = useRef(0);

  // прячем/показываем нав по скроллу
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      setIsVisible(!(current > lastScrollTop.current && current > 80));
      lastScrollTop.current = current;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // префетчим частые маршруты
  useEffect(() => {
    router.prefetch(`/${locale}/cleaning-companies`);
    router.prefetch(`/${locale}/`);
  }, [router, locale]);

  // активный путь без locale-префикса
  const activeKey = useMemo(() => {
    const normalized = pathname?.replace(`/${locale}`, "") || "/";
    return normalized === "" ? "/" : normalized;
  }, [pathname, locale]);

  // навигация с учётом поддоменов (другой хост => full reload)
  const navigate = (path: string) => {
    const isLocalhost = typeof window !== "undefined" && window.location.hostname.includes("localhost");
    const parts = typeof window !== "undefined" ? window.location.hostname.split(".") : [];
    const hasSubdomain = isLocalhost ? parts.length > 1 : parts.length > 2;

    if (hasSubdomain) {
      const protocol = window.location.protocol;
      const port = window.location.port ? `:${window.location.port}` : "";
      const base = isLocalhost ? `localhost${port}` : "clean.kg";
      window.location.href = `${protocol}//${base}/${locale}${path}`;
    } else {
      router.push(`/${locale}${path}`, { scroll: true });
    }
  };

  return (
    <div
      className={`min-w-80 border px-4 tablet:flex hidden z-[25] bg-white drop-shadow-bottom-nav fixed w-full bottom-0 flex-row rounded-t-[26px] items-center justify-between h-[74px] transition-transform duration-300 ease-in-out
        ${isVisible ? "translate-y-0" : "translate-y-full"}`}
    >
      {navArray.map((item) => {
        const labelMap: Record<Locale, string> = {
          ru: item.name_ru,
          ky: item.name_ky,
          en: item.name_en,
        };
        const label = labelMap[locale];
        const isActive = activeKey === item.path;
        const href = `/${locale}${item.path}`;

        // если нет поддомена и не требуется авторизация — используем SPA <Link/>
        const isLocalhost =
          typeof window !== "undefined" && window.location.hostname.includes("localhost");
        const parts =
          typeof window !== "undefined" ? window.location.hostname.split(".") : [];
        const hasSubdomain = isLocalhost ? parts.length > 1 : parts.length > 2;
        const sameHost = !hasSubdomain;

        return (
          <div
            key={item.path}
            className={`px-3 rounded-full ${isActive ? "bg-blue-100" : "bg-white"} w-[44px] h-[44px] flex items-center justify-center flex-col`}
          >
            {sameHost && !item.requiresAuth ? (
              <Link
                href={href}
                prefetch
                onMouseEnter={() => router.prefetch(href)}
                onFocus={() => router.prefetch(href)}
                aria-label={label}
                className="flex items-center justify-center flex-col"
              >
                <Image width={24} height={24} alt="icon" src={isActive ? item.active_icon : item.icon} />
                {!isActive && <span className="text-[10px] font-normal text-[#000000]">{label}</span>}
              </Link>
            ) : (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (item.requiresAuth && !user) {
                    setLoginModal(true);
                    return;
                  }
                  navigate(item.path);
                }}
                onMouseEnter={() => router.prefetch(href)}
                onFocus={() => router.prefetch(href)}
                aria-label={label}
                className="flex items-center justify-center flex-col"
              >
                <Image width={24} height={24} alt="icon" src={isActive ? item.active_icon : item.icon} />
                {!isActive && <span className="text-[10px] font-normal text-[#000000]">{label}</span>}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}