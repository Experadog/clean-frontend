import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

type SearchCompanyFormType = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
};

export default function SearchCompanyModalForm({
  isVisible,
  setIsVisible,
}: SearchCompanyFormType) {
  const t = useTranslations();
  if (!isVisible) return null;
  return (
    <div className="w-full h-full top-0 bg-white absolute flex justify-center items-center z-10 px-6 pt-20">
      <button
        onClick={() => setIsVisible(false)}
        className=" top-0 absolute z-10 left-0 p-6"
      >
        <Image src={"/clear_icon.svg"} width={32} height={32} alt="icon" />
      </button>
      <form className="flex flex-col justify-between h-full w-full">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            placeholder={t("enterYourAddress")}
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
          <input
            type="text"
            placeholder={t("selectAService")}
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
          <input
            type="text"
            placeholder={t("selectCleaningDate")}
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
        </div>
        <div className="flex justify-between items-center my-3 text-xl">
          <button className="text-lg text-gray-400">{t("clearAll")}</button>
          <button className="flex items-center bg-blue text-white rounded-[40px] px-8 py-3 hover:bg-blue-300 transition duration-300">
            <Image
              src={"/search_icon.svg"}
              width={24}
              height={24}
              alt="icon"
              className="w-5 h-5"
            />
            <span>{t("search")}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
