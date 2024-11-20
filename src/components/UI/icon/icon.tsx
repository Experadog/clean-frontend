import React from "react";
import Image from "next/image";

type IconType = {
  icon: string;
  width: number;
  height: number;
  style?: string;
};
export default function Icon({ icon, width, height, style }: IconType) {
  return (
    <Image
      className={style}
      src={icon}
      width={width}
      height={height}
      alt="icon"
    />
  );
}
