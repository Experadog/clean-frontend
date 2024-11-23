"use client";
import Image from "next/image";
import { useState } from "react";
import SearchCompanyModalForm from "./SearchCompanyModalForm";
export default function SearchCompanyForm() {
  const [isVisible, setIsVisible] = useState(false);

  const onSearchCleaningCompany = (e: { preventDefault: () => void }) => {
    e.preventDefault();
  };
  return (
    <div className="flex justify-center py-10 ">
      <form
        onSubmit={onSearchCleaningCompany}
        className="flex justify-center shadow-xl w-[444px] tablet:shadow rounded-[1000px] "
      >
        <div className="flex justify-between py-2 w-full">
          <div className="flex flex-col w-full justify-center tablet:justify-center px-4">
            <input
              className="text-sm w-full focus:outline-none"
              placeholder="Поиск"
            />
          </div>
          <div className="flex justify-end tablet:justify-center px-4 mobile:px-2">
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
