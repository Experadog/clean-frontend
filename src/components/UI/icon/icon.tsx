import Image from "next/image";

type IconType = {
  icon: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
  alt?: string;
};
export default function Icon({
  icon,
  width,
  height,
  className,
  priority = false,
  sizes,
  alt = "",
}: IconType) {
  return (
    <Image
      className={className}
      src={icon}
      width={width}
      height={height}
      alt={alt}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      decoding="async"
      sizes={sizes ?? `${width}px`}
    />
  );
}
