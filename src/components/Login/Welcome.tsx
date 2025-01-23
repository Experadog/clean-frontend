import React from "react";
import Image from "next/image";
import {useTranslations} from 'next-intl';

type WelcomeType = {
  handleNext: () => void;
  setRegistrationModal: (val: boolean) => void;
};
export default function Welcome({
  handleNext,
  setRegistrationModal,
}: WelcomeType) {
  const t = useTranslations();
  return (
    <div className="flex flex-col items-center">
      <Image src={"/logo_icon.svg"} width={190} height={165} alt="picture" />
      <h2 className="text-2xl font-medium text-[#333333]">
        {t('welcomeToClean')}
      </h2>
      <p className="text-base text-gray font-medium mb-5 text-center text-[#666666CC]">
        {t('professionalCleaningServices')}
      </p>
      <div className="gap-2 w-full flex flex-1 flex-col">
        <button
          onClick={handleNext}
          className="bg-blue-100 text-white text-lg rounded-[40px] w-full py-3 hover:bg-blue-300 transition duration-300"
        >
          {t('signIn')}
        </button>
        <button
          onClick={() => setRegistrationModal(true)}
          className="bg-white text-black-100 text-lg rounded-[40px] border border-bg-black w-full py-3 hover:bg-gray-75 transition duration-300"
        >
          {t('createAccount')}
        </button>
      </div>
    </div>
  );
}
