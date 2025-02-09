import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { getGalleryCompany } from "../api/api";
import Image from "next/image";
import { GalleryItemType } from "../types";
import AfterBeforeSlide from "./AfterBeforeSlide";
import { useTranslations } from "next-intl";
import Icon from "@/components/UI/icon/icon";

export default function Gallery({ companyId }: { companyId: number }) {
  const t = useTranslations();

  const [slideData, setSlideData] = useState<GalleryItemType>({
    id: 1,
    after_photo: "",
    before_photo: "",
  });

  const { data } = useQuery({
    queryKey: ["gallery-company"],
    queryFn: () => getGalleryCompany(companyId),
    select: (data) => data.data,
  });

  React.useEffect(() => {
    if (data?.results?.length) {
      setSlideData(data.results[0]);
    }
  }, [data]);

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="gallery">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t("gallery")}
          </h2>
          <button className="border text-sm text-[#767E8C] flex rounded-[100px] px-3 py-2 border-black-600 mobile:hidden hover:bg-gray-75 transition duration-300">
            {t("seeAll")}
          </button>
        </div>

        <div className="flex mobile:flex-col justify-between mt-6 rounded-2xl gap-4">
          <div className="flex border rounded-2xl w-full max-w-[686px] h-full">
            <AfterBeforeSlide
              after_photo={slideData?.after_photo}
              before_photo={slideData?.before_photo}
            />
          </div>
          <div className="grid grid-cols-2 justify-center tablet:grid-cols-1 gap-4 mobile:flex mobile:flex-row mobile:overflow-x-auto">
            {data?.results.map((gallery: GalleryItemType, index: number) => {
              return (
                <div key={index} className="w-full max-w-[225px] h-full max-h-[210px] tablet:h-[93px] mobile:w-[127px] mobile:h-[115px] border rounded-2xl group relative">
                  <Image
                  onClick={() => setSlideData(gallery)}
                  src={gallery.before_photo}
                  width={225}
                  height={210}
                  className="rounded-2xl cursor-pointer w-full h-full object-cover"
                  alt="foto"
                />
                <Icon icon="/eye_icon.svg" width={32} height={32} style="absolute top-[45%] right-[45%] cursor-pointer pointer-events-none opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300"/>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
