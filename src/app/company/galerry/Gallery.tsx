import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getGalleryCompany } from "../api/api";
import Image from "next/image";
import { GalleryItemType } from "../types";

export default function Gallery({ companyId }: { companyId: number }) {
  const { data } = useQuery({
    queryKey: ["gallery-company"],
    queryFn: () => getGalleryCompany(companyId),
    select: (data) => data.data,
  });

  return (
    <div className="container">
      <div className="border rounded-2xl p-6 mb-7" id="gallery">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold leading-[32px]">Галерея</h2>
          <button className="border border-black-600 rounded-[100px] px-3 py-2">
            Посмотреть все
          </button>
        </div>
        <div className="grid grid-rows-1 grid-cols-5 grid-flow-col border gap-4 mt-5">
          {data?.results.map((gallery: GalleryItemType, index: number) => {
            return (
              <Image
                key={gallery.id}
                src={gallery.after_photo}
                width={1000}
                height={1000}
                unoptimized
                loading="lazy"
                alt={"image"}
                // className={`border ${
                //   index === 0
                //     ? "row-span-1 col-span-2"
                //     : "row-span-1 col-span-1"
                // } bg-white rounded-xl ${
                //   index === 0 ? "w-[501px]" : "w-[239px]"
                // } ${index === 0 ? "h-439px" : "h-[208px]"}`}
                className={`${
                  index === 0
                    ? "col-span-1 row-span-1"
                    : "col-span-5 row-span-10"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
