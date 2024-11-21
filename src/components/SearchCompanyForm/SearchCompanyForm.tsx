"use client";
import Image from "next/image";
import { useState } from "react";
import SearchCompanyModalForm from "./SearchCompanyModalForm";
export default function SearchCompanyForm() {
  const today = new Date().toISOString().split("T")[0];

  const [selectedDate] = useState(today);
  const [isVisible, setIsVisible] = useState(false);

  const onSearchCleaningCompany = (e: { preventDefault: () => void }) => {
    e.preventDefault();
  };
  return (
    <div className="flex justify-center py-10 ">
      <form
        onSubmit={onSearchCleaningCompany}
        className="flex justify-center shadow-xl tablet:shadow rounded-[1000px] "
      >
        <div className="flex justify-around py-2">
          <div className="flex flex-col tablet:justify-center border-r border-gray-200 gap-1 px-4">
            <label className="text-xs font-medim mobile:font-normal  mobile:text-gray mobile:hidden">
              Адрес
            </label>
            <button
              onClick={() => setIsVisible(true)}
              className="text-gray w-9 hidden mobile:block text-xs font-normal hover:text-black-100 hover:font-semibold"
            >
              Адрес
            </button>
            <input
              className="text-sm w-full focus:outline-none mobile:hidden"
              placeholder="Где вы находитесь?"
            />
          </div>
          <div className="flex flex-col border-r tablet:justify-center border-gray-200 gap-1 px-4">
            <label className="text-xs font-medim mobile:font-normal mobile:text-gray mobile:hidden">
              Выберите услугу
            </label>
            <button className="text-gray w-full hidden mobile:block text-xs font-normal hover:text-black-100 hover:font-semibold">
              Выберите услугу
            </button>
            <input
              type="text"
              className="text-sm focus:outline-none mobile:hidden"
              placeholder="Услуга?"
            />
          </div>
          <div className="flex flex-col border-r tablet:justify-center  border-gray-200 mobile:border-none gap-1 px-4 tablet:px-2">
            <label className="text-xs font-medium mobile:font-normal mobile:text-gray mobile:hidden">
              Дата уборки
            </label>
            <button className="text-gray w-full hidden mobile:block text-xs font-normal hover:text-black-100 hover:font-semibold">
              Дата уборки
            </button>
            <input
              className="text-sm focus:outline-none mobile:hidden"
              type="date"
              placeholder="Где вы находитесь?"
              value={selectedDate}
            />
          </div>
          <div className="flex  justify-end tablet:justify-center px-4 mobile:px-2">
            <button className=" w-12 h-12 mobile:w-8 mobile:h-8 bg-blue-100 mobile:bg-sky rounded-full flex items-center justify-center">
              <Image
                width={20}
                height={20}
                className="flex m-0 p-0"
                src={"./search_icon.svg"}
                alt={"search_icon"}
              />
            </button>
          </div>
        </div>
      </form>
      <SearchCompanyModalForm
        isVisible={isVisible}
        setIsVisible={setIsVisible}
      />
    </div>
  );
}
