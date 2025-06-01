import Icon from "@/components/UI/icon/icon";
import Image from "next/image";
import { Dispatch, SetStateAction } from "react";
import { GalleryItemType } from "../types";
import AfterBeforeSlideModal from "./AfterBeforeSlideModal";

interface GalleryModalTypes {
  slideData: GalleryItemType;
  setSlideData: Dispatch<SetStateAction<GalleryItemType>>;
  isModalOpen: boolean;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
  galleryData: GalleryItemType[];
}

export const GalleryModal = ({
  slideData,
  setSlideData,
  isModalOpen,
  setIsModalOpen,
  galleryData,
}: GalleryModalTypes) => {
  if (!isModalOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-opacity-50 backdrop-brightness-50 backdrop-blur-md flex justify-center items-start">
      <div className="relative bg-none laptop:p-5 rounded-2xl max-w-[1090px] w-full max-h-[561px] mt-[30px] tablet:mt-0">
        <button
          onClick={() => setIsModalOpen(false)}
          className="absolute top-1 right-1 z-10 text-white hover:text-gray-300"
        >
          <Icon icon="/cancel_gray.svg" width={24} height={24} />
        </button>
        <div className="flex flex-col justify-center rounded-2xl gap-4">
          <div className="rounded-2xl">
            {slideData?.before_photo && slideData?.after_photo && (
              <AfterBeforeSlideModal
                after_photo={slideData.after_photo}
                before_photo={slideData.before_photo}
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
              />
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto w-full">
            {galleryData?.map((gallery: GalleryItemType, index: number) => {
              return (
                <div
                  key={index}
                  className="w-[239px] h-[208px] rounded-2xl min-w-[127px] min-h-[115px] laptop:w-[127px] laptop:h-[115px] laptop:mx-5"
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
      </div>
    </div>
  );
};
