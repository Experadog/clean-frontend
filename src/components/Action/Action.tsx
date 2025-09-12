"use client";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function Action() {
  const router = useRouter();
  const t = useTranslations();

  const handleNavigate = () => {
    router.push(`/cleaning-companies`);
  };

  return (
    <div className="container mx-auto px-4">
      <div className="rounded-3xl bg-gray-600 p-10 tablet:p-8 mobile:p-6 mt-12 grid grid-cols-2 tablet:grid-cols-1 gap-3 tablet:gap-8 mobile:gap-4 items-center justify-center">
        <div className="flex flex-col items-center justify-center">
          <h2 className="text-5xl mobile:text-3xl font-normal leading-tight text-black-800 tracking-tight text-center">
            {t("oneStep")}
          </h2>
          <button
            onClick={handleNavigate}
            className="bg-blue-300 mt-6 rounded-full py-3 px-6 text-lg font-medium text-white hover:bg-blue-200 transition duration-300"
          >
            {t("applyNow")}
          </button>
        </div>
        <div className="rounded-lg flex items-center justify-center">
          <Image src="/roomClean.png" alt="room" width={458} height={350} />
        </div>
      </div>
    </div>
  );
}
