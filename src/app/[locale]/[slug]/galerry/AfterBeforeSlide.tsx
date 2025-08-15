"use client";
import Icon from "@/components/UI/icon/icon";
import { StaticImport } from "next/dist/shared/lib/get-img-props";
import Image from "next/image";
import React, { useState } from "react";

type AfterBeforeSlideType = {
  before_photo: string | StaticImport;
  after_photo: string | StaticImport;
  setIsModalOpen: (e: boolean) => void;
};

export default function AfterBeforeSlide({
  after_photo,
  before_photo,
  setIsModalOpen,
}: AfterBeforeSlideType) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const updateSliderPosition = (
    clientX: number,
    boundingRect: DOMRect
  ) => {
    const x = Math.max(0, Math.min(clientX - boundingRect.left, boundingRect.width));
    const percent = Math.max(0, Math.min((x / boundingRect.width) * 100, 100));
    setSliderPosition(percent);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!isDragging) return;
    const rect = event.currentTarget.getBoundingClientRect();
    updateSliderPosition(event.clientX, rect);
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const touch = event.touches[0];
    updateSliderPosition(touch.clientX, rect);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);
  const handleTouchStart = () => setIsDragging(true);
  const handleTouchEnd = () => setIsDragging(false);

  return (
    <div
      className="relative overflow-hidden w-[501px] h-[439px] min-w-[238px] min-h-[261px] laptop:w-full rounded-2xl"
      onMouseUp={handleMouseUp}
      onTouchEnd={handleTouchEnd}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className="relative w-full h-full select-none rounded-2xl bg"
      >
        <div
          onClick={() => setIsModalOpen(true)}
          className="absolute top-4 right-4 z-10 cursor-pointer"
        >
          <Image src="/zoomOut.svg" alt="zoom" width={32} height={32} />
        </div>
        <div className="absolute inset-0 rounded-2xl overflow-hidden">
          <Image
            src={after_photo || "/fallback.jpg"}
            alt="After"
            width={1000}
            height={1000}
            className="w-full h-full object-cover rounded-2xl"
            sizes="(max-width: 1024px) 100vw, 501px"
            loading="lazy"
          />
        </div>
        <div
          className="absolute inset-0 overflow-hidden rounded-2xl"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <Image
            src={before_photo || "/fallback.jpg"}
            alt="before"
            width={1000}
            height={1000}
            className="w-full h-full object-cover rounded-2xl"
            sizes="(max-width: 1024px) 100vw, 501px"
            loading="lazy"
          />
        </div>

        <div
          className="absolute top-0 bottom-0 w-[1px] bg-white cursor-ew-resize"
          style={{
            left: `calc(${sliderPosition}% - 1px)`,
          }}
        >
          <div className="bg-[#0162DD] flex items-center justify-center absolute rounded-full h-8 w-8 -left-4 top-1/2 transform -translate-y-1/2">
            <Icon
              icon={"/slide_prev_next_icon.svg"}
              width={20}
              height={20}
              className="pointer-events-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
