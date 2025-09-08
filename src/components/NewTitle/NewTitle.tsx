"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";

type Props = {
  className?: string;
};

export default function NewTitle({
  className = "",
}: Props) {
  const t = useTranslations()

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {/* первая строка: маленькая звезда слева */}
      <div className="flex items-center gap-2 relative">
        <div className="w-4 h-4 absolute top-[-5px] left-[-18px]">
          <Image
            src="/starLeftSrc.svg"
            alt=""
            width={16}
            height={16}
            priority
            className="w-4 h-4 select-none"
          />
        </div>
        <div className="w-4 h-4 absolute bottom-[-5px] right-[-18px]">
          <Image
            src="/starRightSrc.svg"
            alt=""
            width={16}
            height={16}
            priority
            className="w-4 h-4 select-none"
          />
        </div>
        <p className="text-[#2C2738] font-semibold uppercase text-[40px] leading-[48px] tablet:text-[24px] tablet:leading-[28px] mobile:text-[20px] mobile:leading-[24px] text-center">
          {t("homeTitle1")}
        </p>
      </div>

      {/* вторая строка: маленькая звезда справа */}
      <div className="flex items-center gap-2">
        <p className="text-[#0162DD] font-semibold uppercase text-[40px] leading-[48px] tablet:text-[24px] tablet:leading-[28px] mobile:text-[20px] mobile:leading-[24px] text-center">
          {t("homeTitle2")}
        </p>

      </div>
    </div>
  );
}