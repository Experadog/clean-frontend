"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import React from "react";

type ModalType = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
  children: React.ReactElement;
};

export default function Modal({
  isVisible,
  setIsVisible,
  children,
}: ModalType) {
  const pathname = usePathname();
  const isReservation = pathname.includes("/reservation");

  if (!isVisible) return null;

  return (
    <div className="w-full h-full fixed top-0 backdrop-brightness-75 backdrop-blur-md flex justify-center items-center z-30">
      <div className="relative tablet:max-w-full bg-white rounded-[24px] flex flex-col justify-center tablet:w-full tablet:h-full tablet:rounded-none items-center shadow px-8 py-6">
        {!isReservation && (
          <button
            className="absolute right-5 top-5"
            onClick={() => setIsVisible(false)}
          >
            <Image src={"/clear_icon.svg"} width={32} height={32} alt="close" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
