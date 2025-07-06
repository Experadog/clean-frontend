import { useTranslations } from 'next-intl';


export default function HowItIsWork() {
  const t = useTranslations();
  return (
    <div className="container mx-auto">
      <div className="flex flex-col pt-[100px] pb-[100px]">
        <div className="flex flex-col items-center justify-center text-[#333333] mobile:pt-[20px] mobile:pb-[34px]">
          <button className="rounded-[1000px] text-[#333333] px-6 py-3 text-xs bg-[#F6F6F6] uppercase leading-4 hover:bg-gray-75 transition duration-300">
            {t('callACleaningServiceInMinutes')}
          </button>
          <h2 className="text-[32px] text-[#1D1F1E] font-medium leading-[37.66px] text-center pt-6 pb-3">
            {t('mainPageTitle2')}
          </h2>
          <p className="text-base text-[#646A69] text-center">
            {t('cleanTheBestHelpForAllTypesOfCleaning')}.
          </p>
        </div>
        <div className="flex flex-row tablet:flex-wrap  gap-6  pt-[65px] mobile:pt-[10px]">

          <div className="flex px-8 py-5 flex-col items-start gap-2 w-1/3 h-[415px] tablet:h-auto mobile:h-auto tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333] transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer">
            <h2 className="text-[32px] font-medium leading-[34px]">
              {t('searchByCleaning')}
            </h2>
            <div className='flex flex-col gap-0'>
              <p className="text-base">
                {t('searchByCleaningDescription')}
              </p>
              <p className="text-base">
                {t('searchByCleaningDescription0')}
              </p>
            </div>
            <p className="text-base">
              {t('searchByCleaningDescription1')}
            </p>
            <p className="text-base">
              {t('searchByCleaningDescription2')}
            </p>
            <p className="text-base">
              {t('searchByCleaningDescription3')}
            </p>
          </div>

          <div className="flex px-8 py-5 flex-col  items-start gap-2 w-1/3 h-[415px] tablet:h-auto mobile:h-auto tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333] transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer">
            <h2 className="text-[32px] font-medium leading-[34px]">
              {t('topCompanies')}
            </h2>
            <div className='flex flex-col gap-0'>
              <p className="text-base">
                {t('topCompaniesDescription')}
              </p>
              <p className="text-base">
                {t('topCompaniesDescription0')}
              </p>
            </div>
            <p className="text-base">
              {t('topCompaniesDescription1')}
            </p>
            <p className="text-base">
              {t('topCompaniesDescription2')}
            </p>
            <p className="text-base">
              {t('topCompaniesDescription3')}
            </p>
          </div>

          <div className="flex px-8 py-5 flex-col  items-start gap-3 w-1/3 h-[415px] tablet:h-auto mobile:h-auto tablet:w-full mobile:w-full bg-[#F6F6F6] rounded-3xl text-[#333333] transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer">
            <h2 className="text-[32px] font-medium leading-[34px]">
              {t('hireACompany')}
            </h2>
            <p className="text-base">
              {t('hireACompanyDescription')}
            </p>
            <p className="text-base">
              {t('hireACompanyDescription0')}
            </p>
            <p className="text-base">
              {t('hireACompanyDescription1')}
            </p>
            <p className="text-base">
              {t('hireACompanyDescription2')}
            </p>
            <p className="text-base">
              {t('hireACompanyDescription3')}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
