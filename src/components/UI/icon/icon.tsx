import Image from "next/image";

type IconType = {
  icon: string;
  width: number;
  height: number;
  className?: string;
};
export default function Icon({ icon, width, height, className }: IconType) {
  return (
    <Image
      className={className}
      src={icon}
      width={width}
      height={height}
      alt="icon"
      priority
    />
  );
}
