import React, { useState } from "react";
import Image from "next/image";
import { GalleryItemType } from "../types";
import AfterBeforeSlide from "./AfterBeforeSlide";
import { useTranslations } from "next-intl";

interface GalleryProps {
  galleryData: GalleryItemType[];
}

export default function Gallery({ galleryData }: GalleryProps) {
  const t = useTranslations();

  const [slideData, setSlideData] = useState<GalleryItemType>({
    id: 1,
    after_photo: "",
    before_photo: "",
  });

  React.useEffect(() => {
    if (galleryData?.length) {
      setSlideData(galleryData[0]);
    }
  }, [galleryData]);

  if (!galleryData) return null;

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

        {galleryData?.length ? (
          <div className="flex mobile:flex-col justify-center mt-6 rounded-2xl gap-4">
            <div className="flex border rounded-2xl">
              {slideData?.before_photo && slideData?.after_photo && (
                <AfterBeforeSlide
                  after_photo={slideData.after_photo}
                  before_photo={slideData.before_photo}
                />
              )}
            </div>
            <div className="grid grid-cols-2 justify-center laptop:grid-cols-1 gap-4 mobile:flex mobile:gap-[22px] overflow-auto w-full">
              {galleryData?.map((gallery: GalleryItemType, index: number) => {
                return (
                  <div
                    key={index}
                    className="border rounded-2xl hover:scale-95 active:scale-90 transition duration-200 w-[239px] h-[208px] mobile:w-[126px] mobile:h-[115px] tablet:w-[146px] tablet:h-[93px] min-w-[126px] min-h-[115px]"
                  >
                    {gallery.before_photo && (
                      <Image
                        onClick={() => setSlideData(gallery)}
                        src={gallery.before_photo}
                        width={239}
                        height={208}
                        className="rounded-2xl cursor-pointer w-full h-full object-cover"
                        alt="foto"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-[35px]">
            <Image
              src="/noGallary.svg"
              alt="no gallary"
              width={132}
              height={132}
            />
            <p className="text-[#767E8C] font-normal text-base">
              В галерее нет фотографий
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
