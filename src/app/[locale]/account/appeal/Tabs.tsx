import { useReservationContext } from "@/Context/ReservationContext";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import Image from "next/image";
import DescriptionForPages from "../components/descriptionForPages/DescriptionForPages";

type TabsProps = {
  tabs: string[];
  activeTab: number;
  setActiveTab: (index: number) => void;
};

export default function Tabs({ tabs, activeTab, setActiveTab }: TabsProps) {
  const t = useTranslations();
  const { isMobile, isSidebarOpen, setIsSidebarOpen } = useReservationContext();
  return (
    <>
      {isMobile && !isSidebarOpen && (
        <div className="bg-white flex items-start gap-1 border-b justify-between py-3 px-3">
          <div className="flex items-center gap-[10px]">
            <div className="border-r pr-[10px]">
              <button
                className="items-center gap-2 p-2 text-gray-700 mobile:flex hidden"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Image src="/arrowBack.svg" width={24} height={24} alt="ss" className="min-w-5 min-h-5" />
              </button>
            </div>
            <div>
              <div className="text-base font-semibold text-[#39434F]">
                <DescriptionForPages descriptionKey="my_appeals" />
              </div>
            </div>
          </div>
          <div>
            <Link href={`/cleaning-companies`}>
              <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-3 py-[10px] rounded-full transition duration-300 min-w-[89px] whitespace-nowrap text-xs font-semibold hidden mobile:block">
                {t("placeAnOrder")}
              </button>
            </Link>
          </div>
        </div>
      )}
      <div className="flex justify-between mobile:w-full py-3 px-[16px] bg-white mb-[24px] mobile:mb-0 gap-5 rounded-xl mobile:rounded-none overflow-x-auto w-full">
        <ul className="flex justify-between mobile:w-full items-center gap-10">
          {tabs.map((tab, index) => (
            <li key={index} className="group">
              <button
                onClick={() => setActiveTab(index)}
                className={`relative transition duration-300 whitespace-nowrap text-[15px] ${activeTab === index ? "text-[#000000]" : "text-[#767E8C]"
                  } group-hover:text-[#000000]`}
              >
                {tab}
                <span
                  className={`absolute bottom-[-24px] mobile:bottom-[-12px] left-0 w-full h-[4px] bg-[#0162DD] rounded-t-full scale-0 transition-all duration-300 ${activeTab === index ? "scale-100" : ""
                    } group-hover:scale-100`}
                ></span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={`/cleaning-companies`}>
          <button className="text-[#0162DD] border border-[#0162DD] hover:text-white hover:bg-[#0162DD] px-[30px] py-[12px] rounded-full transition duration-300 min-w-[190px] whitespace-nowrap text-[14px] font-semibold mobile:hidden">
            {t("placeAnOrder")}
          </button>
        </Link>
      </div>
    </>
  );
}
