"use client";
import React, { useState } from "react";
import Image from "next/image";
import Icon from "@/components/UI/icon/icon";
import { StaticImport } from "next/dist/shared/lib/get-img-props";

type AfterBeforeSlideType = {
  before_photo: string | StaticImport;
  after_photo: string | StaticImport;
};

export default function AfterBeforeSlide({
  after_photo,
  before_photo,
}: AfterBeforeSlideType) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleMove = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!isDragging) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));

    setSliderPosition(percent);
  };
  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  return (
    <div className="relative aspect-[490/439] w-full max-w-[686px] h-[439px] overflow-hidden" onMouseUp={handleMouseUp}>
      <div
        onMouseMove={handleMove}
        onMouseDown={handleMouseDown}
        className="relative overflow-hidden select-none w-full h-full"
      >
        <div>
          <Icon 
            icon="/open_modal_icon.svg" 
            width={32} height={32} 
            style="absolute top-[16px] right-[16px] cursor-pointer z-[9] hover:scale-110 transition duration-300"
          />
        </div>
        <Image
          width={490}
          height={439}
          src={before_photo}
          alt="foto"
          className="rounded-2xl w-full h-full"
        />
        <div
          className="absolute inset-0 overflow-hidden w-full h-full"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <Image
            width={490}
            height={439}
            src={after_photo}
            alt="foto"
            className="rounded-2xl w-full h-full"
          />
        </div>

        <div
          className="absolute top-0 bottom-0 w-[1px] bg-white cursor-ew-resize"
          style={{
            left: `calc(${sliderPosition}% - 1px)`,
          }}
        >
          <div className="bg-[#0162DD] flex items-center justify-center absolute rounded-full h-8 w-8 -left-4 top-1/2 transform -translate-y-1/2">
            <Icon icon={"/slide_prev_next_icon.svg"} width={20} height={20} style="pointer-events-none"/>
          </div>
        </div>
      </div>
    </div>
  );
}
