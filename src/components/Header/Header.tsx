"use client";
import Image from "next/image";
import Login from "../Login/Login";
import { useEffect, useState } from "react";
import OTP from "../OTP";
import Link from "next/link";
import BottomNav from "./BottomNav";
import Registration from "../Registration/Registration";
import Icon from "../UI/icon/icon";

export default function Header() {
  const [loginModal, setLoginModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [user, setUser] = useState<string | null>();

  useEffect(() => {
    const user = sessionStorage.getItem("access");
    setUser(user);
  }, []);

  const onRegistrationUser = () => {
    setLoginModal(false);
    setRegistrationModal(true);
  };

  return (
    <>
      <header className="border-b border-b-border_gray mobile:hidden bg-white">
        <div className="container mx-auto">
          <div className="flex justify-between items-center py-4">
            <Link href={"/"}>
              <Image
                height={40}
                width={90}
                src={"./logo_main.svg"}
                alt={"logo"}
              />
            </Link>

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
                  {user ? (
                    <div className="border hover:cursor-pointer border-border-[#E5E7EB] rounded-[100px] flex justify-center pl-4 pr-2 py-2  gap-2">
                      <Image
                        width={24}
                        height={24}
                        src={"/menu.svg"}
                        alt={"menu_icon"}
                      />

                      <Link
                        href={"/account"}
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
