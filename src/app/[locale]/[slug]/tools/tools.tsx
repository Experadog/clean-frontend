import React from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function Tools({ tools }: { tools: [] | undefined }) {
  const t = useTranslations();

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="tools">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl mobile:text-xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t("equipment")}
          </h2>
          <button className="border text-sm text-[#767E8C] flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        </div>
        {tools?.length ? (
          <div className="flex flex-wrap flex-row mt-5 mb-5 gap-5">
            {tools?.map((item) => {
              return (
                <button
                  className="bg-gray-600 mr-4 rounded-[100px] px-4 py-3 text-base text-black-100 hover:scale-110 transition duration-300"
                  key={item}
                >
                  {item}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
            <Image src="/noTools.svg" alt="no tools" width={48} height={94} />
            <p className="text-[#767E8C] font-normal text-base">
              Оборудование отсутствует
            </p>
          </div>
        )}
        {tools?.length ? (
          <button className="hidden text-base  border w-full text-[#222222] justify-center rounded-[100px] px-3 py-2 border-black-600 mobile:flex hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
}
