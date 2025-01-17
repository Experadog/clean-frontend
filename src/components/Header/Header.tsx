"use client";
import Image from "next/image";
import Login from "../Login/Login";
import OTP from "../OTP";
import BottomNav from "./BottomNav";
import Registration from "../Registration/Registration";
import Som from "../../../public/som_sign_icon.svg.svg";
import Icon from "../UI/icon/icon";
import Logo from "../../../public/logo_main.svg";
import { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { useRouter, usePathname, Locale, Link } from "@/i18n/routing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { changeRoute } from "@/app/[locale]/reservation/api/api";
import { getUserApi } from "@/app/[locale]/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";

export default function Header() {
  const languageMap: { [key: string]: string } = {
    ru: 'Рус',
    en: 'Eng',
    ky: 'Кыр',
  };

  const {
    type_of_room,
    regularity,
    date_time_of_cleaning,
    servicesData,
    selectedContact,
    address,
    payment,
    acceptance,
    agreement,
    additionally,
    reservationModalVisible,
    setReservationModal,
  } = useReservationContext();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const locale: string | string[]= params.locale || 'ru'
  const resolvedLocale = Array.isArray(locale) ? locale[0] : locale;
  const queryClient = useQueryClient();
  const [loginModal, setLoginModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [languageIsOpen, setLanguageOpen] = useState(false);
  const [cityIsOpen, setCityIsOpen] = useState(false);
  const [language, setLanguage] = useState<string>(languageMap[resolvedLocale]);
  const [city, setCity] = useState("Бишкек");

  const languageRef = useRef<HTMLLIElement | null>(null);
  const cityRef = useRef<HTMLLIElement | null>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (languageRef.current && e.target instanceof Node && !languageRef.current.contains(e.target) ) {
      setLanguageOpen(false);
    }
    if (cityRef.current && e.target instanceof Node && !cityRef.current.contains(e.target)) {
      setCityIsOpen(false);
    }
  }, []);

  useEffect(() => {
    setLanguage(languageMap[resolvedLocale] || "Рус");
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  const changeLanguage = (locale: string) => {
    const languageLabel = languageMap[locale] || 'Рус';
    setLanguage(languageLabel);
    setLanguageOpen(false);
  
    router.replace(
      { pathname },
      { locale: locale as Locale }
    );
  };

  const user = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  const onRegistrationUser = () => {
    setLoginModal(false);
    setRegistrationModal(true);
  };


  const { mutate } = useMutation({
    mutationKey: ["route-move"],
    mutationFn: () => changeRoute(),
    onSuccess: (data) => {
      if (data.data.status) {
        router.push(`/account/appeal/`);
      } else {
        router.push(`/reservation/${data?.data.state}/`);
      }
      queryClient.invalidateQueries({
        queryKey: ["reservation-id"],
      });
    },
  });

  const isRoute = pathname.includes("additionally");

  const isDisaledRoute = () => {
    const currentRoute = pathName;

    switch (currentRoute) {
        case "/reservation/services":
            const hasIncompleteServices = servicesData.some(
                (service) =>
                    service.area === null ||
                    service.area === undefined ||
                    !service.serviceId
            );
            return (
                !type_of_room || !date_time_of_cleaning || !regularity ||
                hasIncompleteServices
            );

        case "/reservation/contact":
            console.log("Контактные данные:", { selectedContact });
            return !selectedContact;

        case "/reservation/address":
            console.log("Адрес:", { address });
            return !address;

        case "/reservation/payment":
            console.log("Оплата:", {
                payment,
                agreement,
                acceptance,
            });
            return !payment || !agreement || !acceptance;

        case "/reservation/additionally":
            console.log("Дополнительно:", { additionally });
            return !additionally.length;

        default:
            return true;
    }
};

  const [routes, setRoutes] = useState([
    {
      link: "Услуги",
      state: "services",
      status: false,
    },
    {
      link: "Контактные",
      state: "contact",
      status: false,
    },
    {
      link: "Адрес",
      state: "address",
      status: false,
    },
    {
      link: "Оплаты",
      state: "payment",
      status: false,
    },
    {
      link: "Дополнительно",
      state: "additionally",
      status: false,
    },
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setRoutes((prevRoutes) =>
      prevRoutes.map((route, index) =>
        index === currentIndex ? { ...route, status: true } : route
      )
    );
    if (currentIndex < routes.length - 1) {
      setCurrentIndex((prevIndex) => prevIndex + 1);
    }
    mutate();
  };

  const idDisabled = isDisaledRoute();

  return (
    <>
      <header className="border-b border-b-border_gray  bg-white tablet:hidden mobile:hidden">
        <div className="container mx-auto">
          <div className="flex justify-between items-center  py-4">
            <Link href={`/`}>
              <Image height={40} width={90} src={Logo} alt={"logo"} />
            </Link>

            {!usePathname().includes("/reservation/") ? (
              <nav className="text-base gap-5">
                <ul className="flex align-center flex-1">
                  <li
                    ref={languageRef}
                    onClick={() => setLanguageOpen(!languageIsOpen)}
                    className="flex items-center w-[130px] relative px-8 cursor-pointer z-20"
                  >
                    <Image
                      width={24}
                      height={24}
                      src={"/global-line.svg"}
                      alt={"lang"}
                    />
                    <p className="px-2 text-[#000000] w-full">{language}</p>
                    {languageIsOpen ? (
                      <ul className="flex flex-col bg-white absolute rounded-[10px] top-11 w-full">
                        <li
                          onClick={() => changeLanguage('ru')}
                          className={`${language === 'Рус' ? 'bg-[#F3F3F3]' : 'bg-[#FFF]'} flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/russian_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Русский</p>
                          </div>
                        </li>

                        <li
                          onClick={() => changeLanguage('en')}
                          className={`${language === 'Eng' ? 'bg-[#F3F3F3]' : 'bg-[#FFF]'} flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/russian_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">English</p>
                          </div>
                        </li>

                        <li
                          onClick={() => changeLanguage('ky')}
                          className={`${language === 'Кыр' ? 'bg-[#F3F3F3]' : 'bg-[#FFF]'} flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <Icon
                              width={22}
                              height={16}
                              icon="/kyrgyz_language_icon.svg"
                            />
                            <p className="text-[#6B6B6B] text-sm">Кыргызский</p>
                          </div>
                        </li>
                        
                      </ul>
                    ) : null}
                  </li>
                  <li ref={cityRef} className="flex align-center relative px-2 flex-1 basis-6">
                    <button
                      onClick={() => {
                        setCityIsOpen(!cityIsOpen);
                      }}
                      className="flex w-[80px] gap-2 flex-row items-center text-[#000000]"
                    >
                      <span className="flex-1">{city}</span>
                      <Icon icon={"/bottom_icon.svg"} width={10} height={6} />
                    </button>
                    {cityIsOpen ? (
                      <ul className="flex flex-col border bg-white absolute rounded-[10px] top-11 w-full">
                        <li
                          onClick={() => {
                            setCity("Бишкек");
                            setCityIsOpen(false);
                          }}
                          className={`flex-row  rounded-[10px] flex gap-[6px] ${
                            language ? "bg-[#F3F3F3]" : "bg-[#FFF]"
                          } hover:bg-[#F3F3F3] cursor-pointer`}
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <p className="text-[#6B6B6B] text-sm">Бишкек</p>
                          </div>
                        </li>
                        <li
                          onClick={() => {
                            setCity("Ош");
                            setCityIsOpen(false);
                          }}
                          className="flex-row  rounded-[10px] flex gap-[6px] hover:bg-[#F3F3F3] cursor-pointer"
                        >
                          <div className="flex justify-between px-3 py-3 gap-[6px]">
                            <p className="text-[#6B6B6B] text-sm">Ош</p>
                          </div>
                        </li>
                      </ul>
                    ) : null}
                  </li>
                  <li className="flex items-center  justify-end ml-6 px-2">
                    {user?.data ? (
                      <div className="border hover:cursor-pointer border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2">
                        <Image
                          width={24}
                          height={24}
                          src={"/menu.svg"}
                          alt={"menu_icon"}
                        />

                        <Link
                          href={`/account/appeal`}
                          className="bg-black-100  w-[32px] h-[32px] rounded-[100px] justify-center items-center flex overflow-hidden"
                        >
                          <p className="text-white text-center">A</p>
                        </Link>
                      </div>
                    ) : (
                      <div
                        onClick={() => setLoginModal(true)}
                        className="border border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2"
                      >
                        <Image
                          width={24}
                          height={24}
                          src={"/menu.svg"}
                          alt={"menu_icon"}
                        />

                        <Image
                          width={32}
                          height={32}
                          src={"/avatar.svg"}
                          alt={"avatar_icon"}
                        />
                      </div>
                    )}
                  </li>
                </ul>
              </nav>
            ) : (
              <>
                <nav className="flex flex-row tablet:hidden mobile:hidden">
                  <ul className="flex flex-row gap-7">
                    {routes.map((nav, key) => {
                      return (
                        <li
                          className="flex flex-row items-center gap-2"
                          key={key}
                        >
                          <div
                            className={`rounded-md border border-[#ABABAB] py-[3px] px-2  ${
                              nav.status
                                ? "bg-[#0162DD]"
                                : `${
                                    `${pathname}` ===
                                    `/reservation/` + nav.state
                                      ? "bg-[#0162DD]"
                                      : "bg-[#ABABAB]"
                                  }`
                            } text-white`}
                          >
                            {nav.status ? "\u2713" : key + 1}
                          </div>
                          <p className="text-sm font-semibold text-[#ABABAB]">
                            {nav.link}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
                <button
                  disabled={idDisabled}
                  onClick={() => handleNext()}
                  className={`${
                    isRoute ? " bg-[#0162DD]" : "bg-[#4F4F4F]"
                  } text-white flex flex-row tablet:hidden mobile:hidden items-center gap-[6px] text-base font-semibold rounded-[199px] py-[15px] px-6`}
                >
                  <span>{isRoute ? "Оформить" : "Следующий"}</span>
                  <Icon
                    icon="/arrow_right_white_icon.svg"
                    width={24}
                    height={24}
                  />
                </button>
                <button
                  onClick={() => setReservationModal(!reservationModalVisible)}
                  className="hidden tablet:flex mobile:flex text-[#000000] text-xl font-semibold gap-[6px]"
                >
                  <p>0</p>
                  <Icon icon={Som} width={13} height={19} />
                  <Icon
                    icon={
                      !reservationModalVisible
                        ? "/chevron_right_icon.svg"
                        : "/chevron_bottom_icon.svg"
                    }
                    width={13}
                    height={19}
                  />
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <Login
        loginModal={loginModal}
        setLoginModal={setLoginModal}
        setOtpModal={setOtpModal}
        setRegistrationModal={onRegistrationUser}
      />
      <OTP otpModal={otpModal} setOtpModal={setOtpModal} />
      <BottomNav />
      <Registration
        isVisible={registrationModal}
        setIsVisible={setRegistrationModal}
        setOtp={setOtpModal}
      />
    </>
  );
}
