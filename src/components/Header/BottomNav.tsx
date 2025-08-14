import { User } from "@/app/[locale]/account/appeal/Appeal";
import { Locale, usePathname } from "@/i18n/routing";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navArray = [
  {
    name_ru: "Главная",
    name_ky: "Үй",
    name_en: "Home",
    icon: "/home_icon.svg",
    active_icon: "/home_active_icon.svg",
    path: `/`,
    requiresAuth: false,
  },
  {
    name_ru: "Услуги",
    name_ky: "Кызматтар",
    name_en: "Services",
    icon: "/star_icon.svg",
    active_icon: "/star_active_icon.svg",
    path: `/cleaning-companies`,
    requiresAuth: false,
  },
  {
    name_ru: "Избранное",
    name_ky: "Сүйүктүүлөр",
    name_en: "Favorites",
    icon: "/heart_icon.svg",
    active_icon: "/heart_active_icon.svg",
    path: `/account/favorites`,
    requiresAuth: true,
  },
  {
    name_ru: "Аккаунт",
    name_ky: "Каттоо эсеби",
    name_en: "Account",
    icon: "/user_icon.svg",
    active_icon: "/user_active_icon.svg",
    path: `/account/cabinet`,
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
  const currentLocale = params.locale as Locale;
  const pathName = usePathname();

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollTop = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;

      if (currentScroll > lastScrollTop.current && currentScroll > 80) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollTop.current = currentScroll;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavigation = (path: string, requiresAuth: boolean) => {
    if (requiresAuth && !user) {
      setLoginModal(true);
      return;
    }

    const isLocalhost = window.location.hostname.includes("localhost");
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    const hostParts = window.location.hostname.split(".");
    const hasSubdomain = isLocalhost
      ? hostParts.length > 1
      : hostParts.length > 2;
    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}/${currentLocale}${path}`;
    } else {
      router.push(`/${currentLocale}${path}`);
    }
  };

  return (

    <div
      className={`min-w-80 border px-4 tablet:flex hidden z-[25] bg-white drop-shadow-bottom-nav fixed w-full bottom-0 flex-row rounded-t-[26px] items-center justify-between h-[74px] transition-transform duration-300 ease-in-out 
        ${isVisible ? "translate-y-0" : "translate-y-full"}
      `}>
      {navArray.map((item, key) => (
        <button
          onClick={(e) => {
            e.preventDefault();
            handleNavigation(item.path, item.requiresAuth);
          }}
          className={`px-3 rounded-full ${pathName === item.path ? "bg-blue-100" : "bg-white"
            } w-[44px] h-[44px] items-center justify-center flex flex-col`}
          key={key}
        >
          <Image
            width={24}
            height={24}
            alt="icon"
            src={pathName === item.path ? item.active_icon : item.icon}
          />
          <p
            className={`text-[10px] font-normal text-[#000000] ${pathName === item.path ? "hidden" : "block"
              }`}
          >
            {item[`name_${currentLocale}`] ?? item.name_ky}
          </p>
        </button>
      ))}
    </div>
  );
}
