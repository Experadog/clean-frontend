"use client";
import Image from "next/image";
import Login from "../Login/Login";
import { useState } from "react";
import OTP from "../OTP";
import Link from "next/link";
import BottomNav from "./BottomNav";
import Registration from "../Registration/Registration";
import Icon from "../UI/icon/icon";
import { useRouter, usePathname } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { changeRoute } from "@/app/reservation/api/api";
import Logo from "../../../public/logo_main.svg";
import { getUserApi } from "@/app/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import Som from "../../../public/som_sign_icon.svg.svg";

export default function Header() {
  const {
    type_of_room,
    regularity,
    date_time_of_cleaning,
    serviceId,
    area,
    selectedContact,
    address,
    payment,
    acceptance,
    agreement,
    additionally,
    reservationModalVisible,
    setReservationModal,
  } = useReservationContext();
  const [loginModal, setLoginModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  const pathName = usePathname();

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
      router.push(`/reservation/${data?.data.state}/`);
      queryClient.invalidateQueries({
        queryKey: ["reservation-id"],
      });
    },
  });

  const isRoute = pathName.includes("additionally");

  const isDisaledRoute = () => {
    const currentRoute = pathName;
    switch (currentRoute) {
      case "/reservation/services":
        return (
          !type_of_room ||
          !date_time_of_cleaning ||
          !area ||
          !serviceId ||
          !regularity
        );
      case "/reservation/contact":
        return !selectedContact;
      case "/reservation/address":
        return !address;
      case "/reservation/payment":
        return !payment || !agreement || !acceptance;
      case "/reservation/additionally":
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

  const [currentIndex, setCurrentIndex] = useState(0); // Для отслеживания текущего индекса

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
      <header className="border-b border-b-border_gray  bg-white">
        <div className="container mx-auto">
          <div className="flex justify-between items-center py-4">
            <Link href={"/"}>
              <Image height={40} width={90} src={Logo} alt={"logo"} />
            </Link>

            {!usePathname().includes("/reservation/") ? (
              <nav className="text-base gap-5">
                <ul className="flex align-center">
                  <li className="flex items-center px-3">
                    <Image
                      width={24}
                      height={24}
                      src={"./global-line.svg"}
                      alt={"lang"}
                    />
                    <p className="px-2 text-[#000000]">Рус</p>
                  </li>
                  <li className="flex align-center px-2">
                    <button className="flex flex-row items-center gap-2 text-[#000000]">
                      <span>Бишкек</span>
                      <Icon icon={"/bottom_icon.svg"} width={10} height={6} />
                    </button>
                  </li>
                  <li className="flex items-center justify-center ml-6 px-2">
                    {user?.data ? (
                      <div className="border hover:cursor-pointer border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2">
                        <Image
                          width={24}
                          height={24}
                          src={"/menu.svg"}
                          alt={"menu_icon"}
                        />

                        <Link
                          href={"/account/appeal"}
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
                                    `${pathName}` ===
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
