"use client";

type CleaningAreaInputProps = {
  label: string;
  cleaningArea: number;
  price: number;
  className?: string;
};

export const CleaningAreaInput = ({
  label,
  cleaningArea,
  price,
  className = "",
}: CleaningAreaInputProps) => {

  const totalSum = Math.round(price * Number(cleaningArea) || 0);

  return (
    <div className={`w-full flex flex-col gap-2 relative ${className}`}>
      <div className="flex justify-between">
        <label className="text-sm text-[#767E8C]">{label}</label>
        <span className="text-sm text-[#949393]">{price}cом/m²</span>
      </div>

      <div className="flex items-center justify-between border px-3 py-2 rounded-lg text-black bg-white">
        <div className="flex">
          <span>{cleaningArea} m²=</span>
          <div>{totalSum} сом</div>
        </div>
      </div>
    </div>
  );
};
