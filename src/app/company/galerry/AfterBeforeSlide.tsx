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
    <div className="relative" onMouseUp={handleMouseUp}>
      <div
        onMouseMove={handleMove}
        onMouseDown={handleMouseDown}
        className="relative w-full aspect-[70/45] m-auto overflow-hidden select-none"
      >
        <Image
          src={before_photo}
          alt={"image"}
          width={500}
          height={439}
          className="h-full w-500 rounded-2xl"
        />
        <div
          className="absolute top-0 left-0 right-0 w-full max-w-[700px] aspect-[70/45] m-auto overflow-hidden select-none"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <Image
            width={500}
            height={439}
            src={after_photo}
            alt={"image"}
            className="h-full w-500 rounded-2xl"
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-[1px] bg-white cursor-ew-resize"
          style={{
            left: `calc(${sliderPosition}% - 1px)`,
          }}
        >
          <div className="bg-[#0162DD] flex absolute rounded-full h-3 w-3 -left-1 top-[calc(50%-5px)]">
            <Icon icon={"/slide_prev_next_icon.svg"} width={24} height={24} />
          </div>
        </div>
      </div>
    </div>
  );
}
