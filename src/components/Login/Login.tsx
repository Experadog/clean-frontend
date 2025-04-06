"use client";
import React, { useState } from "react";
import Image from "next/image";
import Welcome from "./Welcome";
import SignIn from "./SignIn";

type LoginType = {
  loginModal: boolean;
  setLoginModal: (val: boolean) => void;
  setOtpModal: (val: boolean) => void;
  setRegistrationModal: (val: boolean) => void;
};
export default function Login({
  loginModal,
  setLoginModal,
  setOtpModal,
  setRegistrationModal,
}: LoginType) {
  const [loginStep, setLoginStep] = useState(1);

  const handleNext = () => {
    if (loginStep < 2) {
      setLoginStep((prevStep) => prevStep + 1);
    }
  };

  const loginContent = () => {
    switch (loginStep) {
      case 1:
        return (
          <Welcome
            handleNext={handleNext}
            setRegistrationModal={setRegistrationModal}
          />
        );
      case 2:
        return (
          <SignIn
            setOtpModal={setOtpModal}
            setLoginModal={setLoginModal}
            setRegistrationModal={setRegistrationModal}
          />
        );
      default:
        return (
          <Welcome
            handleNext={handleNext}
            setRegistrationModal={setRegistrationModal}
          />
        );
    }
  };

  if (!loginModal) return null;

  return (
    <div className="w-full z-20 h-full fixed top-0 backdrop-brightness-75 backdrop-blur-md flex justify-center items-center">
      <div className="relative min-w-[406px] mobile:min-w-0 bg-white rounded-[24px] flex flex-col justify-center tablet:w-full tablet:h-full tablet:rounded-none items-center shadow px-8 py-6 numeric">
        <button
          className="absolute right-5 top-5"
          onClick={() => setLoginModal(false)}
        >
          <Image src={"/clear_icon.svg"} width={32} height={32} alt={"ss"} />
        </button>

        {loginContent()}
      </div>
    </div>
  );
}
