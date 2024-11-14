import React from "react";
import Image from "next/image";

type SearchCompanyFormType = {
  isVisible: boolean;
  setIsVisible: (val: boolean) => void;
};

export default function SearchCompanyModalForm({
  isVisible,
  setIsVisible,
}: SearchCompanyFormType) {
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
            placeholder="Укажите адресс"
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
          <input
            type="text"
            placeholder="Выберите услугу"
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
          <input
            type="text"
            placeholder="Выберите Дату уборки"
            className="border px-4 py-4 rounded-[16px] text-lg border-border_input"
          />
        </div>
        <div className="flex justify-between items-center my-3 text-xl">
          <button className="text-lg text-gray-400">Очистить все</button>
          <button className="flex items-center bg-blue text-white rounded-[40px] px-8 py-3">
            <Image src={"/search_icon.svg"} width={24} height={24} alt="icon" />
            <span>Поиск</span>
          </button>
        </div>
      </form>
    </div>
  );
}
