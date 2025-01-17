import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { getGalleryCompany } from "../api/api";
import Image from "next/image";
import { GalleryItemType } from "../types";
import AfterBeforeSlide from "./AfterBeforeSlide";
import {useTranslations} from 'next-intl';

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

  return (
    <div className="wrapper mx-auto">
      <div className="border rounded-2xl p-6 mb-7" id="gallery">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold leading-[32px] text-[#1C1C1C]">
            {t('gallery')}
          </h2>
          <button className="border border-black-600 rounded-[100px] px-3 py-2 text-[#767E8C]">
            {t('seeAll')}
          </button>
        </div>

        <div className="grid grid-cols-2 justify-between mt-6 border gap-6">
          <div className="flex-1 flex border">
            <AfterBeforeSlide
              after_photo={slideData?.after_photo}
              before_photo={slideData?.before_photo}
            />
          </div>
          <div className="grid grid-cols-2">
            {data?.results.map((gallery: GalleryItemType, index: number) => {
              return (
                <Image
                  onClick={() => setSlideData(gallery)}
                  key={index}
                  src={gallery.before_photo}
                  width={239}
                  height={208}
                  className="flex rounded-2xl w-[239px] h-[208px]"
                  alt={"foto"}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
