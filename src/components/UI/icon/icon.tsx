"use client";

import Image, { StaticImageData } from "next/image";
import React from "react";

type IconProps = {
  icon: string | StaticImageData;
  width: number;
  height: number;
  alt?: string;
  className?: string;
  /** Локальная заглушка на случай 4xx/timeout */
  fallbackSrc?: string;
};

/** Источник как строка */
function toSrc(input: string | StaticImageData): string {
  return typeof input === "string" ? input : input.src;
}

/** Это удалённый URL? */
function isRemoteUrl(src: string): boolean {
  return /^https?:\/\//i.test(src);
}

/** Это svg (по pathname без query/hash) */
function isSvg(src: string): boolean {
  try {
    const url = new URL(src, "http://stub.local"); // base для относительных путей не важна
    return url.pathname.toLowerCase().endsWith(".svg");
  } catch {
    // невалидный URL -> проверим по строке
    const clean = src.split("?")[0].split("#")[0];
    return clean.toLowerCase().endsWith(".svg");
  }
}

/** Подписанные S3/Yandex ссылки: лучше отдавать напрямую браузеру */
function isSignedS3(src: string): boolean {
  return src.includes("X-Amz-") || src.includes("X-Amz-Signature");
}

export default function Icon({
  icon,
  width,
  height,
  alt = "",
  className,
  fallbackSrc = "/fallback-icon.svg",
}: IconProps) {
  const original = toSrc(icon);
  const remote = isRemoteUrl(original);
  const svg = isSvg(original);
  const signed = isSignedS3(original);

  // state для фолбэка
  const [broken, setBroken] = React.useState<boolean>(false);

  // Если удалённый SVG — рендерим нативный <img>, чтобы обойти оптимизацию Next
  if (remote && svg) {
    const src = broken ? fallbackSrc : original;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        width={width}
        height={height}
        alt={alt}
        className={className}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          if (!broken) setBroken(true);
        }}
      />
    );
  }

  // Для остальных случаев — next/image.
  // Если ссылка подписанная или svg-ресурс удалённый, отключаем оптимизацию.
  const unoptimized = remote && (svg || signed);

  const imgSrc = broken ? fallbackSrc : original;

  return (
    <Image
      src={imgSrc}
      width={width}
      height={height}
      alt={alt}
      className={className}
      loading="lazy"
      unoptimized={unoptimized}
      onError={() => {
        if (!broken) setBroken(true);
      }}
    />
  );
}