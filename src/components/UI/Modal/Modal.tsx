import React from "react";
import Image from "next/image";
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
  if (!isVisible) return null;
  return (
    <div className="w-full h-full absolute top-0 backdrop-brightness-75 backdrop-blur-md flex justify-center items-center z-10">
      <div className="relative max-w-[406px] tablet:max-w-full bg-white rounded-[24px] flex flex-col justify-center   tablet:w-full tablet:h-full tablet:rounded-none items-center shadow px-8 py-6">
        <button
          className="absolute right-5 top-5"
          onClick={() => setIsVisible(false)}
        >
          <Image src={"./clear_icon.svg"} width={32} height={32} alt={"ss"} />
        </button>
        {children}
      </div>
    </div>
  );
}
