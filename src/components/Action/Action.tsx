import React from "react";
import {useTranslations} from 'next-intl';

export default function Action() {
  const t = useTranslations();
  return (
    <div className="container mx-auto">
      <div className="rounded-3xl bg-gray-600 pt-[84px] pb-[84px] pl-[84px] tablet:pt-[64px] tablet:pb-[64px] tablet:pl-[64px] mobile:pl-[32px] mobile:pt-[32px] mobile:pb-[32px] mt-[50px]">
        <div className="w-[40%] tablet:w-[60%] mobile:w-[90%]">
          <h2 className="text-[48px] mobile:text-[28px] font-normal leading-[64.96px] mobile:leading-[32px] text-black-800  tracking-[-3%]">
            {t('oneStep')}
          </h2>
          <button className="bg-blue-300 mt-[24px] rounded-[200px] py-4 px-6 text-xl font-medium text-white hover:cursor-pointer hover:bg-blue-200 transition duration-300">
            {t('applyNow')}
          </button>
        </div>
      </div>
    </div>
  );
}
